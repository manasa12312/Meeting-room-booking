package com.example.roombooking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.roombooking.TestcontainersConfiguration;
import com.example.roombooking.dto.BookingResponse;
import com.example.roombooking.dto.CreateBookingRequest;
import com.example.roombooking.exception.BookingConflictException;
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

    private Long mapleId;
    private Long cedarId;
    private LocalDate tomorrow;

    @BeforeEach
    void bookMapleTomorrow() {
        mapleId = findRoomId("Maple");
        cedarId = findRoomId("Cedar");
        tomorrow = LocalDate.now(officeClock).plusDays(1);
        bookTenToEleven(mapleId);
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
        jdbcTemplate.update("UPDATE bookings SET is_cancelled = TRUE WHERE room_id = ?", mapleId);

        BookingResponse booking = bookTenToEleven(mapleId);

        assertThat(booking.id()).isNotNull();
    }

    private BookingResponse bookTenToEleven(Long roomId) {
        return bookingService.createBooking(
                new CreateBookingRequest(
                        roomId,
                        tomorrow,
                        LocalTime.of(10, 0),
                        LocalTime.of(11, 0),
                        "Sprint planning",
                        "asha@example.com"));
    }

    private Long findRoomId(String roomName) {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM rooms WHERE name = ?", Long.class, roomName);
    }
}
