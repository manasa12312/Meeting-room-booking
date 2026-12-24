package com.example.roombooking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.roombooking.TestcontainersConfiguration;
import com.example.roombooking.dto.BookingResponse;
import com.example.roombooking.dto.CreateBookingRequest;
import com.example.roombooking.exception.BookingConflictException;
import com.example.roombooking.exception.BookingNotFoundException;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/** Checks the rules that depend on what the database gives back. Each test is rolled back. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@Transactional
class BookingServiceDatabaseTest {

    @Autowired private BookingService bookingService;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private Clock officeClock;

    private static final String ASHA = "asha@example.com";
    private static final String BEN = "ben@example.com";

    private Long mapleId;
    private Long cedarId;
    private LocalDate tomorrow;
    private Long mapleBookingId;

    @BeforeEach
    void bookMapleTomorrow() {
        mapleId = findRoomId("Maple");
        cedarId = findRoomId("Cedar");
        tomorrow = LocalDate.now(officeClock).plusDays(1);
        mapleBookingId = bookTenToEleven(mapleId).id();
    }

    @Test
    void shouldRejectSecondBookingWhenRoomAndTimeAreTheSame() {
        assertThatThrownBy(() -> bookTenToEleven(mapleId))
                .isInstanceOf(BookingConflictException.class);
    }

    @Test
    void shouldCreateBookingWhenOnlyAnotherRoomIsBooked() {
        BookingResponse booking = bookTenToEleven(cedarId);

        assertThat(booking.room().name()).isEqualTo("Cedar");
    }

    @Test
    void shouldCreateBookingWhenEarlierOneWasCancelled() {
        bookingService.cancelBooking(mapleBookingId, ASHA);

        BookingResponse booking = bookTenToEleven(mapleId);

        assertThat(booking.id()).isNotNull();
    }

    @Test
    void shouldRejectCancellingWhenBookingBelongsToSomeoneElse() {
        assertThatThrownBy(() -> bookingService.cancelBooking(mapleBookingId, BEN))
                .isInstanceOf(BookingNotFoundException.class);
        assertThat(bookingService.getOrganizerBookings(ASHA).upcoming().getFirst().isCancelled())
                .isFalse();
    }

    @Test
    void shouldListOnlyBookingsOfThatOrganizer() {
        assertThat(bookingService.getOrganizerBookings(ASHA).upcoming()).hasSize(1);
        assertThat(bookingService.getOrganizerBookings(BEN).upcoming()).isEmpty();
    }

    private BookingResponse bookTenToEleven(Long roomId) {
        return bookingService.createBooking(
                new CreateBookingRequest(
                        roomId,
                        tomorrow,
                        LocalTime.of(10, 0),
                        LocalTime.of(11, 0),
                        "Sprint planning",
                        ASHA));
    }

    private Long findRoomId(String roomName) {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM rooms WHERE name = ?", Long.class, roomName);
    }
}
