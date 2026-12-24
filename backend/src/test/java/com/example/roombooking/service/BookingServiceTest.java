package com.example.roombooking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.roombooking.dto.BookingResponse;
import com.example.roombooking.dto.CreateBookingRequest;
import com.example.roombooking.dto.OrganizerBookingsResponse;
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
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** As in the domain guide, "now" is Monday 09:00 in office time. */
@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    private static final ZoneId OFFICE_TIME_ZONE = ZoneId.of("Asia/Kolkata");
    private static final LocalDate MONDAY = LocalDate.of(2026, 12, 28);
    private static final Instant MONDAY_START = Instant.parse("2026-12-27T18:30:00Z");
    private static final Instant TUESDAY_START = Instant.parse("2026-12-28T18:30:00Z");
    private static final String ASHA = "asha@example.com";
    private static final Long BOOKING_ID = 7L;
    private static final Long MAPLE_ID = 1L;
    private static final Room MAPLE = new Room(MAPLE_ID, "Maple", 8, "Floor 2", true, true, false);

    @Mock private RoomRepository roomRepository;
    @Mock private BookingRepository bookingRepository;

    private BookingService bookingService;

    @BeforeEach
    void setNowToMondayMorning() {
        Clock fixedClock = Clock.fixed(mondayAt("09:00"), OFFICE_TIME_ZONE);
        bookingService = new BookingService(roomRepository, bookingRepository, fixedClock);
    }

    @Test
    void shouldCreateBookingWhenRoomIsFree() {
        givenMapleBookings();
        givenSavingWorks();

        BookingResponse booking = bookingService.createBooking(request("10:00", "11:00"));

        assertThat(booking.room().name()).isEqualTo("Maple");
        assertThat(booking.date()).isEqualTo(MONDAY);
        assertThat(booking.startTime()).isEqualTo(LocalTime.of(10, 0));
        assertThat(booking.endTime()).isEqualTo(LocalTime.of(11, 0));
        assertThat(booking.title()).isEqualTo("Design review");
    }

    @Test
    void shouldRejectBookingWhenTimesOverlap() {
        givenMapleBookings(booking("10:00", "11:00"));

        assertThatThrownBy(() -> bookingService.createBooking(request("10:30", "11:30")))
                .isInstanceOf(BookingConflictException.class);
        verify(bookingRepository, never()).save(any());
    }

    @ParameterizedTest(name = "{0} to {1}")
    @CsvSource({"09:30, 10:30", "10:00, 11:00", "10:15, 10:45", "09:30, 11:30"})
    void shouldRejectBookingWhenItSharesAnyTime(String start, String end) {
        givenMapleBookings(booking("10:00", "11:00"));

        assertThatThrownBy(() -> bookingService.createBooking(request(start, end)))
                .isInstanceOf(BookingConflictException.class);
    }

    @Test
    void shouldCreateBookingWhenItStartsAsAnotherEnds() {
        givenMapleBookings(booking("10:00", "11:00"));
        givenSavingWorks();

        BookingResponse booking = bookingService.createBooking(request("11:00", "12:00"));

        assertThat(booking.startTime()).isEqualTo(LocalTime.of(11, 0));
    }

    @Test
    void shouldCreateBookingWhenItEndsAsAnotherStarts() {
        givenMapleBookings(booking("10:00", "11:00"));
        givenSavingWorks();

        BookingResponse booking = bookingService.createBooking(request("09:00", "10:00"));

        assertThat(booking.endTime()).isEqualTo(LocalTime.of(10, 0));
    }

    @ParameterizedTest(name = "{0} to {1}")
    @CsvSource({"11:00, 10:00", "10:00, 10:00"})
    void shouldRejectBookingWhenEndIsNotAfterStart(String start, String end) {
        assertThatThrownBy(() -> bookingService.createBooking(request(start, end)))
                .isInstanceOf(InvalidBookingTimeException.class)
                .hasMessage("The end time must be after the start time.");
    }

    @ParameterizedTest(name = "{0} to {1}")
    @CsvSource({"07:30, 08:30", "19:30, 20:30"})
    void shouldRejectBookingWhenOutsideBookingHours(String start, String end) {
        assertThatThrownBy(() -> bookingService.createBooking(request(start, end)))
                .isInstanceOf(InvalidBookingTimeException.class)
                .hasMessage("Rooms can be booked from 08:00 to 20:00.");
    }

    @ParameterizedTest(name = "{0} to {1}")
    @CsvSource({"10:10, 11:00", "10:00, 11:10", "10:00:30, 11:00"})
    void shouldRejectBookingWhenTimeIsNotOnStep(String start, String end) {
        assertThatThrownBy(() -> bookingService.createBooking(request(start, end)))
                .isInstanceOf(InvalidBookingTimeException.class)
                .hasMessage("Times must be in steps of 15 minutes.");
    }

    @Test
    void shouldCreateBookingWhenItLastsTheWholeDay() {
        LocalDate tuesday = MONDAY.plusDays(1);
        when(roomRepository.findByIdAndLock(MAPLE_ID)).thenReturn(Optional.of(MAPLE));
        givenSavingWorks();

        BookingResponse booking = bookingService.createBooking(request(tuesday, "08:00", "20:00"));

        assertThat(booking.date()).isEqualTo(tuesday);
    }

    @Test
    void shouldRejectBookingWhenItStartsEarlierToday() {
        assertThatThrownBy(() -> bookingService.createBooking(request("08:30", "10:00")))
                .isInstanceOf(BookingInPastException.class);
    }

    @Test
    void shouldRejectBookingWhenDateHasPassed() {
        LocalDate sunday = MONDAY.minusDays(1);

        assertThatThrownBy(() -> bookingService.createBooking(request(sunday, "10:00", "11:00")))
                .isInstanceOf(BookingInPastException.class);
    }

    @Test
    void shouldCreateBookingWhenItStartsExactlyNow() {
        givenMapleBookings();
        givenSavingWorks();

        BookingResponse booking = bookingService.createBooking(request("09:00", "10:00"));

        assertThat(booking.startTime()).isEqualTo(LocalTime.of(9, 0));
    }

    @Test
    void shouldRejectBookingWhenRoomDoesNotExist() {
        when(roomRepository.findByIdAndLock(MAPLE_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> bookingService.createBooking(request("10:00", "11:00")))
                .isInstanceOf(RoomNotFoundException.class);
    }

    @Test
    void shouldStoreEmailInLowercase() {
        givenMapleBookings();
        givenSavingWorks();
        ArgumentCaptor<Booking> savedBooking = ArgumentCaptor.forClass(Booking.class);

        bookingService.createBooking(request("10:00", "11:00"));

        verify(bookingRepository).save(savedBooking.capture());
        assertThat(savedBooking.getValue().getOrganizerEmail()).isEqualTo("asha@example.com");
    }

    @Test
    void shouldListBookingAsPastWhenItHasEnded() {
        givenAshaBookings(booking("08:00", "09:00"));

        OrganizerBookingsResponse bookings = bookingService.getOrganizerBookings(ASHA);

        assertThat(bookings.upcoming()).isEmpty();
        assertThat(bookings.past()).hasSize(1);
        assertThat(bookings.past().getFirst().canCancel()).isFalse();
    }

    @Test
    void shouldListBookingAsUpcomingWhenItIsInProgress() {
        givenAshaBookings(booking("08:30", "09:30"));

        OrganizerBookingsResponse bookings = bookingService.getOrganizerBookings(ASHA);

        assertThat(bookings.past()).isEmpty();
        assertThat(bookings.upcoming()).hasSize(1);
        assertThat(bookings.upcoming().getFirst().canCancel()).isFalse();
    }

    @Test
    void shouldAllowCancellingWhenBookingHasNotStarted() {
        givenAshaBookings(booking("10:00", "11:00"));

        OrganizerBookingsResponse bookings = bookingService.getOrganizerBookings(ASHA);

        assertThat(bookings.upcoming().getFirst().canCancel()).isTrue();
        assertThat(bookings.upcoming().getFirst().isCancelled()).isFalse();
    }

    @Test
    void shouldKeepCancelledBookingInList() {
        givenAshaBookings(cancelledBooking("10:00", "11:00"));

        OrganizerBookingsResponse bookings = bookingService.getOrganizerBookings(ASHA);

        assertThat(bookings.upcoming().getFirst().isCancelled()).isTrue();
        assertThat(bookings.upcoming().getFirst().canCancel()).isFalse();
    }

    @Test
    void shouldPutNearestBookingFirstInBothLists() {
        givenAshaBookings(
                booking("08:00", "08:15"),
                booking("08:30", "08:45"),
                booking("10:00", "11:00"),
                booking("14:00", "15:00"));

        OrganizerBookingsResponse bookings = bookingService.getOrganizerBookings(ASHA);

        assertThat(bookings.upcoming())
                .extracting(BookingResponse::startTime)
                .containsExactly(LocalTime.of(10, 0), LocalTime.of(14, 0));
        assertThat(bookings.past())
                .extracting(BookingResponse::startTime)
                .containsExactly(LocalTime.of(8, 30), LocalTime.of(8, 0));
    }

    @Test
    void shouldFindBookingsWhenEmailHasCapitalLetters() {
        givenAshaBookings(booking("10:00", "11:00"));

        OrganizerBookingsResponse bookings =
                bookingService.getOrganizerBookings("Asha@Example.com");

        assertThat(bookings.upcoming()).hasSize(1);
    }

    @Test
    void shouldCancelBookingWhenItHasNotStarted() {
        Booking booking = booking("10:00", "11:00");
        givenAshaBooking(booking);

        bookingService.cancelBooking(BOOKING_ID, ASHA);

        assertThat(booking.isCancelled()).isTrue();
    }

    @Test
    void shouldCancelBookingWhenEmailHasCapitalLetters() {
        Booking booking = booking("10:00", "11:00");
        givenAshaBooking(booking);

        bookingService.cancelBooking(BOOKING_ID, "Asha@Example.com");

        assertThat(booking.isCancelled()).isTrue();
    }

    @ParameterizedTest(name = "{0} to {1}")
    @CsvSource({"09:00, 10:00", "08:30, 09:30", "08:00, 09:00"})
    void shouldRejectCancellingWhenBookingHasStarted(String start, String end) {
        Booking booking = booking(start, end);
        givenAshaBooking(booking);

        assertThatThrownBy(() -> bookingService.cancelBooking(BOOKING_ID, ASHA))
                .isInstanceOf(BookingAlreadyStartedException.class);
        assertThat(booking.isCancelled()).isFalse();
    }

    @Test
    void shouldRejectCancellingWhenBookingIsAlreadyCancelled() {
        givenAshaBooking(cancelledBooking("10:00", "11:00"));

        assertThatThrownBy(() -> bookingService.cancelBooking(BOOKING_ID, ASHA))
                .isInstanceOf(BookingAlreadyCancelledException.class);
    }

    @Test
    void shouldRejectCancellingWhenBookingIsNotFound() {
        when(bookingRepository.findByIdAndOrganizerEmail(BOOKING_ID, ASHA))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> bookingService.cancelBooking(BOOKING_ID, ASHA))
                .isInstanceOf(BookingNotFoundException.class);
    }

    private void givenAshaBookings(Booking... bookings) {
        when(bookingRepository.findOrganizerBookings(ASHA)).thenReturn(List.of(bookings));
    }

    private void givenAshaBooking(Booking booking) {
        when(bookingRepository.findByIdAndOrganizerEmail(BOOKING_ID, ASHA))
                .thenReturn(Optional.of(booking));
    }

    private void givenMapleBookings(Booking... bookings) {
        when(roomRepository.findByIdAndLock(MAPLE_ID)).thenReturn(Optional.of(MAPLE));
        when(bookingRepository.findActiveBookingsForDay(MAPLE_ID, MONDAY_START, TUESDAY_START))
                .thenReturn(List.of(bookings));
    }

    private void givenSavingWorks() {
        when(bookingRepository.save(any())).then(returnsFirstArg());
    }

    private CreateBookingRequest request(String start, String end) {
        return request(MONDAY, start, end);
    }

    private CreateBookingRequest request(LocalDate date, String start, String end) {
        return new CreateBookingRequest(
                MAPLE_ID,
                date,
                LocalTime.parse(start),
                LocalTime.parse(end),
                "Design review",
                "Asha@Example.com");
    }

    private Booking booking(String start, String end) {
        return new Booking(
                MAPLE, "Sprint planning", "ben@example.com", mondayAt(start), mondayAt(end));
    }

    private Booking cancelledBooking(String start, String end) {
        Booking booking = booking(start, end);
        booking.cancel();
        return booking;
    }

    private Instant mondayAt(String time) {
        return MONDAY.atTime(LocalTime.parse(time)).atZone(OFFICE_TIME_ZONE).toInstant();
    }
}
