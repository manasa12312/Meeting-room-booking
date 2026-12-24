package com.example.roombooking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalTime;

/** One stretch of the day in office time. Only booked slots have a title. */
public record TimeSlotResponse(
        @JsonFormat(pattern = TIME_FORMAT) LocalTime startTime,
        @JsonFormat(pattern = TIME_FORMAT) LocalTime endTime,
        SlotStatus status,
        String title) {

    private static final String TIME_FORMAT = "HH:mm";
}
