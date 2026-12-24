package com.example.roombooking.dto;

import java.util.List;

/**
 * Upcoming bookings have not ended yet. The next one comes first, and so does the latest past one.
 */
public record OrganizerBookingsResponse(
        List<BookingResponse> upcoming, List<BookingResponse> past) {}
