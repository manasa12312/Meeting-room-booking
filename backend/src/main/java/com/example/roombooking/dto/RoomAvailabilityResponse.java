package com.example.roombooking.dto;

import java.time.LocalDate;
import java.util.List;

public record RoomAvailabilityResponse(
        RoomResponse room, LocalDate date, List<TimeSlotResponse> slots) {}
