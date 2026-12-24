package com.example.roombooking.service;

import static com.example.roombooking.model.BookingRules.CLOSING_TIME;
import static com.example.roombooking.model.BookingRules.OPENING_TIME;
import static com.example.roombooking.model.BookingRules.STEP_MINUTES;

import com.example.roombooking.dto.BookingResponse;
import com.example.roombooking.dto.CreateBookingRequest;
import com.example.roombooking.dto.OrganizerBookingsResponse;
import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.exception.BookingAlreadyCancelledException;
import com.example.roombooking.exception.BookingAlreadyStartedException;
import com.example.roombooking.exception.BookingConflictException;
import com.example.roombooking.exception.BookingInPastException;
import com.example.roombooking.exception.BookingNotFoundException;
import com.example.roombooking.exception.InvalidBookingTimeException;
import com.example.roombooking.exception.RoomNotFoundException;
import com.example.roombooking.model.Booking;
import com.example.roombooking.model.Room;
import com.example.roombooking.repository.BookingRepository;
import com.example.roombooking.repository.RoomRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final Clock officeClock;

    public BookingService(
            RoomRepository roomRepository, BookingRepository bookingRepository, Clock officeClock) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.officeClock = officeClock;
    }

    @Transactional
    public BookingResponse createBooking(CreateBookingRequest request) {
        checkTimesFollowRules(request.startTime(), request.endTime());
        Instant startTime = toInstant(request.date(), request.startTime());
        Instant endTime = toInstant(request.date(), request.endTime());
        if (startTime.isBefore(officeClock.instant())) {
            throw new BookingInPastException();
        }

        // Locking the room makes a second request for it wait here until this one is saved.
        // Without the lock, both could find the time free and both could book it.
        Room room =
                roomRepository
                        .findByIdAndLock(request.roomId())
                        .orElseThrow(() -> new RoomNotFoundException(request.roomId()));
        if (hasOverlap(room.getId(), request.date(), startTime, endTime)) {
            throw new BookingConflictException(room.getId());
        }

        Booking savedBooking =
                bookingRepository.save(
                        new Booking(
                                room,
                                request.title().trim(),
                                normalizeEmail(request.organizerEmail()),
                                startTime,
                                endTime));
        return toResponse(savedBooking, officeClock.instant());
    }

    /** Cancelled bookings stay in both lists, so people can see that a cancel worked. */
    public OrganizerBookingsResponse getOrganizerBookings(String organizerEmail) {
        Instant now = officeClock.instant();
        List<Booking> bookings =
                bookingRepository.findOrganizerBookings(normalizeEmail(organizerEmail));
        List<BookingResponse> upcoming =
                bookings.stream()
                        .filter(booking -> !hasEnded(booking, now))
                        .map(booking -> toResponse(booking, now))
                        .toList();
        List<BookingResponse> past =
                bookings.stream()
                        .filter(booking -> hasEnded(booking, now))
                        .map(booking -> toResponse(booking, now))
                        .toList();
        return new OrganizerBookingsResponse(upcoming, past.reversed());
    }

    /** Someone else's booking counts as not found, so nobody learns that it exists. */
    @Transactional
    public void cancelBooking(Long bookingId, String organizerEmail) {
        Booking booking =
                bookingRepository
                        .findByIdAndOrganizerEmail(bookingId, normalizeEmail(organizerEmail))
                        .orElseThrow(() -> new BookingNotFoundException(bookingId));
        if (booking.isCancelled()) {
            throw new BookingAlreadyCancelledException(bookingId);
        }
        if (hasStarted(booking, officeClock.instant())) {
            throw new BookingAlreadyStartedException(bookingId);
        }
        // Hibernate saves the change when the transaction ends.
        booking.cancel();
    }

    private void checkTimesFollowRules(LocalTime startTime, LocalTime endTime) {
        if (!endTime.isAfter(startTime)) {
            throw new InvalidBookingTimeException("The end time must be after the start time.");
        }
        if (startTime.isBefore(OPENING_TIME) || endTime.isAfter(CLOSING_TIME)) {
            throw new InvalidBookingTimeException(
                    "Rooms can be booked from %s to %s.".formatted(OPENING_TIME, CLOSING_TIME));
        }
        if (!isOnStep(startTime) || !isOnStep(endTime)) {
            throw new InvalidBookingTimeException(
                    "Times must be in steps of %d minutes.".formatted(STEP_MINUTES));
        }
    }

    private boolean isOnStep(LocalTime time) {
        boolean isWholeMinute = time.truncatedTo(ChronoUnit.MINUTES).equals(time);
        return isWholeMinute && time.getMinute() % STEP_MINUTES == 0;
    }

    private boolean hasOverlap(Long roomId, LocalDate date, Instant startTime, Instant endTime) {
        List<Booking> bookings =
                bookingRepository.findActiveBookingsForDay(
                        roomId, startOfDay(date), startOfDay(date.plusDays(1)));
        return bookings.stream()
                .anyMatch(booking ->
                        startTime.isBefore(booking.getEndTime())
                                && endTime.isAfter(booking.getStartTime()));
    }

    private boolean hasStarted(Booking booking, Instant now) {
        return !booking.getStartTime().isAfter(now);
    }

    private boolean hasEnded(Booking booking, Instant now) {
        return !booking.getEndTime().isAfter(now);
    }

    /** Capital letters do not matter in emails, so they are always stored in lowercase. */
    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private BookingResponse toResponse(Booking booking, Instant now) {
        return new BookingResponse(
                booking.getId(),
                RoomResponse.from(booking.getRoom()),
                LocalDate.ofInstant(booking.getStartTime(), officeClock.getZone()),
                LocalTime.ofInstant(booking.getStartTime(), officeClock.getZone()),
                LocalTime.ofInstant(booking.getEndTime(), officeClock.getZone()),
                booking.getTitle(),
                booking.isCancelled(),
                !booking.isCancelled() && !hasStarted(booking, now));
    }

    private Instant startOfDay(LocalDate date) {
        return toInstant(date, LocalTime.MIDNIGHT);
    }

    private Instant toInstant(LocalDate date, LocalTime time) {
        return date.atTime(time).atZone(officeClock.getZone()).toInstant();
    }
}
