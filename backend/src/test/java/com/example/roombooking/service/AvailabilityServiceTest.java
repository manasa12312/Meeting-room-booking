package com.example.roombooking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.example.roombooking.dto.RoomAvailabilityResponse;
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
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AvailabilityServiceTest {

    private static final ZoneId OFFICE_TIME_ZONE = ZoneId.of("Asia/Kolkata");
    private static final Long MAPLE_ID = 1L;
    private static final Room MAPLE = new Room(MAPLE_ID, "Maple", 8, "Floor 2", true, true, false);
    private static final LocalDate MONDAY = LocalDate.of(2026, 12, 28);
    // Midnight in Bangalore is 18:30 the evening before in UTC.
    private static final Instant MONDAY_START = Instant.parse("2026-12-27T18:30:00Z");
    private static final Instant TUESDAY_START = Instant.parse("2026-12-28T18:30:00Z");

    @Mock private RoomRepository roomRepository;
    @Mock private BookingRepository bookingRepository;

    @Test
    void shouldShowWholeDayFreeWhenNothingIsBooked() {
        givenMondayBookings();

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY.minusDays(1), "12:00");

        assertThat(slots).containsExactly(free("08:00", "20:00"));
    }

    @Test
    void shouldShowFreeTimesAroundBooking() {
        givenMondayBookings(booking("10:00", "11:00", "Sprint planning"));

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY.minusDays(1), "12:00");

        assertThat(slots)
                .containsExactly(
                        free("08:00", "10:00"),
                        booked("10:00", "11:00", "Sprint planning"),
                        free("11:00", "20:00"));
    }

    @Test
    void shouldNotShowFreeTimeWhenBookingsTouch() {
        givenMondayBookings(
                booking("08:00", "11:00", "Workshop"), booking("11:00", "20:00", "Training"));

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY.minusDays(1), "12:00");

        assertThat(slots)
                .containsExactly(
                        booked("08:00", "11:00", "Workshop"), booked("11:00", "20:00", "Training"));
    }

    @Test
    void shouldShowPassedTimeUntilNextStepWhenDayHasStarted() {
        givenMondayBookings();

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY, "10:07");

        assertThat(slots).containsExactly(passed("08:00", "10:15"), free("10:15", "20:00"));
    }

    @Test
    void shouldShowTimeAsFreeWhenItStartsExactlyNow() {
        givenMondayBookings();

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY, "09:00");

        assertThat(slots).containsExactly(passed("08:00", "09:00"), free("09:00", "20:00"));
    }

    @Test
    void shouldKeepShowingBookingWhenItHasEnded() {
        givenMondayBookings(booking("08:00", "09:00", "Stand-up"));

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY, "10:00");

        assertThat(slots)
                .containsExactly(
                        booked("08:00", "09:00", "Stand-up"),
                        passed("09:00", "10:00"),
                        free("10:00", "20:00"));
    }

    @Test
    void shouldShowNoFreeTimeWhenOfficeHasClosed() {
        givenMondayBookings();

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY, "23:50");

        assertThat(slots).containsExactly(passed("08:00", "20:00"));
    }

    @Test
    void shouldShowNoFreeTimeWhenDateHasPassed() {
        givenMondayBookings();

        List<TimeSlotResponse> slots = getMondaySlotsWhenNowIs(MONDAY.plusDays(1), "07:00");

        assertThat(slots).containsExactly(passed("08:00", "20:00"));
    }

    @Test
    void shouldTellFirstBookableTimeWhenDayHasStarted() {
        givenMondayBookings(booking("10:00", "11:00", "Sprint planning"));

        RoomAvailabilityResponse availability =
                createService(MONDAY, "10:07").getAvailability(MAPLE_ID, MONDAY);

        assertThat(availability.firstBookableTime()).isEqualTo(LocalTime.of(10, 15));
    }

    @Test
    void shouldUseOfficeDateWhenTodayIsAskedFor() {
        givenMondayBookings();

        // At 00:30 on Monday in Bangalore it is still Sunday in UTC.
        RoomAvailabilityResponse availability =
                createService(MONDAY, "00:30").getAvailabilityForToday(MAPLE_ID);

        assertThat(availability.date()).isEqualTo(MONDAY);
    }

    @Test
    void shouldRejectRoomThatDoesNotExist() {
        when(roomRepository.findById(MAPLE_ID)).thenReturn(Optional.empty());
        AvailabilityService availabilityService = createService(MONDAY, "09:00");

        assertThatThrownBy(() -> availabilityService.getAvailability(MAPLE_ID, MONDAY))
                .isInstanceOf(RoomNotFoundException.class);
    }

    private void givenMondayBookings(Booking... bookings) {
        when(roomRepository.findById(MAPLE_ID)).thenReturn(Optional.of(MAPLE));
        when(bookingRepository.findActiveBookingsForDay(MAPLE_ID, MONDAY_START, TUESDAY_START))
                .thenReturn(List.of(bookings));
    }

    private List<TimeSlotResponse> getMondaySlotsWhenNowIs(LocalDate today, String now) {
        return createService(today, now).getAvailability(MAPLE_ID, MONDAY).slots();
    }

    private AvailabilityService createService(LocalDate today, String now) {
        Clock fixedClock = Clock.fixed(officeInstant(today, now), OFFICE_TIME_ZONE);
        return new AvailabilityService(roomRepository, bookingRepository, fixedClock);
    }

    private Booking booking(String start, String end, String title) {
        return new Booking(
                MAPLE,
                title,
                "asha@example.com",
                officeInstant(MONDAY, start),
                officeInstant(MONDAY, end));
    }

    private Instant officeInstant(LocalDate date, String time) {
        return date.atTime(LocalTime.parse(time)).atZone(OFFICE_TIME_ZONE).toInstant();
    }

    private TimeSlotResponse free(String start, String end) {
        return slot(start, end, SlotStatus.FREE, null);
    }

    private TimeSlotResponse passed(String start, String end) {
        return slot(start, end, SlotStatus.PASSED, null);
    }

    private TimeSlotResponse booked(String start, String end, String title) {
        return slot(start, end, SlotStatus.BOOKED, title);
    }

    private TimeSlotResponse slot(String start, String end, SlotStatus status, String title) {
        return new TimeSlotResponse(LocalTime.parse(start), LocalTime.parse(end), status, title);
    }
}
