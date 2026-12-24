package com.example.roombooking.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.roombooking.TestcontainersConfiguration;
import com.example.roombooking.model.Booking;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
class BookingRepositoryTest {

    private static final String INSERT_BOOKING =
            """
            INSERT INTO bookings (room_id, title, organizer_email, start_time, end_time, is_cancelled)
            VALUES (?, ?, 'asha@example.com', ?::timestamptz, ?::timestamptz, ?)
            """;
    private static final long UNKNOWN_ROOM_ID = 9999;
    private static final Instant DAY_START = Instant.parse("2026-12-28T00:00:00Z");
    private static final Instant NEXT_DAY_START = Instant.parse("2026-12-29T00:00:00Z");

    @Autowired private BookingRepository bookingRepository;
    @Autowired private JdbcTemplate jdbcTemplate;

    private Long mapleId;
    private Long cedarId;

    @BeforeEach
    void findRooms() {
        mapleId = findRoomId("Maple");
        cedarId = findRoomId("Cedar");
    }

    @Test
    void shouldReturnBookingsInTimeOrder() {
        insertBooking(mapleId, "Later", "2026-12-28T11:00:00Z", "2026-12-28T12:00:00Z", false);
        insertBooking(mapleId, "Earlier", "2026-12-28T09:00:00Z", "2026-12-28T10:00:00Z", false);

        assertThat(findMapleTitles()).containsExactly("Earlier", "Later");
    }

    @Test
    void shouldLeaveOutBookingsForOtherRooms() {
        insertBooking(cedarId, "Cedar", "2026-12-28T09:00:00Z", "2026-12-28T10:00:00Z", false);

        assertThat(findMapleTitles()).isEmpty();
    }

    @Test
    void shouldLeaveOutBookingsForOtherDays() {
        insertBooking(mapleId, "Day before", "2026-12-27T23:00:00Z", "2026-12-27T23:30:00Z", false);
        insertBooking(mapleId, "Day after", "2026-12-29T00:00:00Z", "2026-12-29T01:00:00Z", false);

        assertThat(findMapleTitles()).isEmpty();
    }

    @Test
    void shouldLeaveOutCancelledBookings() {
        insertBooking(mapleId, "Cancelled", "2026-12-28T09:00:00Z", "2026-12-28T10:00:00Z", true);

        assertThat(findMapleTitles()).isEmpty();
    }

    @Test
    void shouldRefuseBookingWhenEndIsNotAfterStart() {
        String sameTime = "2026-12-28T09:00:00Z";

        assertThatThrownBy(() -> insertBooking(mapleId, "No length", sameTime, sameTime, false))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("bookings_end_after_start");
    }

    @Test
    void shouldRefuseBookingWhenRoomDoesNotExist() {
        assertThatThrownBy(() ->
                        insertBooking(
                                UNKNOWN_ROOM_ID,
                                "No room",
                                "2026-12-28T09:00:00Z",
                                "2026-12-28T10:00:00Z",
                                false))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("bookings_room_fk");
    }

    private Long findRoomId(String roomName) {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM rooms WHERE name = ?", Long.class, roomName);
    }

    private void insertBooking(
            Long roomId, String title, String start, String end, boolean isCancelled) {
        jdbcTemplate.update(INSERT_BOOKING, roomId, title, start, end, isCancelled);
    }

    private List<String> findMapleTitles() {
        return bookingRepository
                .findActiveBookingsForDay(mapleId, DAY_START, NEXT_DAY_START)
                .stream()
                .map(Booking::getTitle)
                .toList();
    }
}
