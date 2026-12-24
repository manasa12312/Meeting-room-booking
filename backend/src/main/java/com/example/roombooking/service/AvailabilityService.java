package com.example.roombooking.service;

import static com.example.roombooking.model.BookingRules.CLOSING_TIME;
import static com.example.roombooking.model.BookingRules.OPENING_TIME;
import static com.example.roombooking.model.BookingRules.STEP_MINUTES;

import com.example.roombooking.dto.RoomAvailabilityResponse;
import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.dto.SlotStatus;
import com.example.roombooking.dto.TimeSlotResponse;
import com.example.roombooking.exception.RoomNotFoundException;
import com.example.roombooking.model.Booking;
import com.example.roombooking.model.Room;
import com.example.roombooking.repository.BookingRepository;
import com.example.roombooking.repository.RoomRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AvailabilityService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final Clock officeClock;

    public AvailabilityService(
            RoomRepository roomRepository, BookingRepository bookingRepository, Clock officeClock) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.officeClock = officeClock;
    }

    public RoomAvailabilityResponse getAvailabilityForToday(Long roomId) {
        return getAvailability(roomId, LocalDate.now(officeClock));
    }

    public RoomAvailabilityResponse getAvailability(Long roomId, LocalDate date) {
        Room room =
                roomRepository
                        .findById(roomId)
                        .orElseThrow(() -> new RoomNotFoundException(roomId));
        List<Booking> bookings =
                bookingRepository.findActiveBookingsForDay(
                        roomId, startOfDay(date), startOfDay(date.plusDays(1)));
        LocalTime firstBookableTime = findFirstBookableTime(date);
        return new RoomAvailabilityResponse(
                RoomResponse.from(room),
                date,
                firstBookableTime,
                createSlots(bookings, firstBookableTime));
    }

    /** Walks through the day in order, filling the gaps between bookings. */
    private List<TimeSlotResponse> createSlots(
            List<Booking> bookings, LocalTime firstBookableTime) {
        List<TimeSlotResponse> slots = new ArrayList<>();
        LocalTime gapStart = OPENING_TIME;
        for (Booking booking : bookings) {
            LocalTime bookingStart = toOfficeTime(booking.getStartTime());
            LocalTime bookingEnd = toOfficeTime(booking.getEndTime());
            slots.addAll(createGapSlots(gapStart, bookingStart, firstBookableTime));
            slots.add(
                    new TimeSlotResponse(
                            bookingStart, bookingEnd, SlotStatus.BOOKED, booking.getTitle()));
            gapStart = bookingEnd;
        }
        slots.addAll(createGapSlots(gapStart, CLOSING_TIME, firstBookableTime));
        return slots;
    }

    /** A gap can be all free, all passed, or passed until now and free after that. */
    private List<TimeSlotResponse> createGapSlots(
            LocalTime gapStart, LocalTime gapEnd, LocalTime firstBookableTime) {
        if (!gapStart.isBefore(gapEnd)) {
            return List.of();
        }
        if (!firstBookableTime.isAfter(gapStart)) {
            return List.of(createSlot(gapStart, gapEnd, SlotStatus.FREE));
        }
        if (!firstBookableTime.isBefore(gapEnd)) {
            return List.of(createSlot(gapStart, gapEnd, SlotStatus.PASSED));
        }
        return List.of(
                createSlot(gapStart, firstBookableTime, SlotStatus.PASSED),
                createSlot(firstBookableTime, gapEnd, SlotStatus.FREE));
    }

    private TimeSlotResponse createSlot(LocalTime start, LocalTime end, SlotStatus status) {
        return new TimeSlotResponse(start, end, status, null);
    }

    private LocalTime findFirstBookableTime(LocalDate date) {
        LocalDateTime nextStep = roundUpToStep(LocalDateTime.now(officeClock));
        if (date.isAfter(nextStep.toLocalDate())) {
            return OPENING_TIME;
        }
        if (date.isBefore(nextStep.toLocalDate())) {
            return CLOSING_TIME;
        }
        return nextStep.toLocalTime();
    }

    private LocalDateTime roundUpToStep(LocalDateTime now) {
        LocalDateTime currentStep =
                now.truncatedTo(ChronoUnit.MINUTES).minusMinutes(now.getMinute() % STEP_MINUTES);
        return currentStep.isBefore(now) ? currentStep.plusMinutes(STEP_MINUTES) : currentStep;
    }

    private Instant startOfDay(LocalDate date) {
        return date.atStartOfDay(officeClock.getZone()).toInstant();
    }

    private LocalTime toOfficeTime(Instant instant) {
        return LocalTime.ofInstant(instant, officeClock.getZone());
    }
}
