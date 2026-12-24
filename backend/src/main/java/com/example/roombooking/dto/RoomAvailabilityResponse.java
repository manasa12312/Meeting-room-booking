package com.example.roombooking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/** Bookings on this date can start at firstBookableTime or later. */
public record RoomAvailabilityResponse(
        RoomResponse room,
        LocalDate date,
        @JsonFormat(pattern = "HH:mm") LocalTime firstBookableTime,
        List<TimeSlotResponse> slots) {}
