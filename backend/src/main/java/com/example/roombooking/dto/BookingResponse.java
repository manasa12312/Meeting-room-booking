package com.example.roombooking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.LocalTime;

/** The date and times are in office time. */
public record BookingResponse(
        Long id,
        RoomResponse room,
        LocalDate date,
        @JsonFormat(pattern = TIME_FORMAT) LocalTime startTime,
        @JsonFormat(pattern = TIME_FORMAT) LocalTime endTime,
        String title,
        boolean isCancelled,
        boolean canCancel) {

    private static final String TIME_FORMAT = "HH:mm";
}
