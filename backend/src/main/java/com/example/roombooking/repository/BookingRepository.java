package com.example.roombooking.repository;

import com.example.roombooking.model.Booking;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query(
            """
            SELECT booking FROM Booking booking
            WHERE booking.room.id = :roomId
              AND booking.isCancelled = FALSE
              AND booking.startTime >= :dayStart
              AND booking.startTime < :nextDayStart
            ORDER BY booking.startTime
            """)
    List<Booking> findActiveBookingsForDay(Long roomId, Instant dayStart, Instant nextDayStart);
}
