package com.example.roombooking.controller;

import com.example.roombooking.dto.RoomAvailabilityResponse;
import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.service.AvailabilityService;
import com.example.roombooking.service.RoomService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/rooms")
public class RoomController {

    private final RoomService roomService;
    private final AvailabilityService availabilityService;

    public RoomController(RoomService roomService, AvailabilityService availabilityService) {
        this.roomService = roomService;
        this.availabilityService = availabilityService;
    }

    @GetMapping
    public List<RoomResponse> getRooms() {
        return roomService.getRooms();
    }

    @GetMapping("/{roomId}/availability")
    public RoomAvailabilityResponse getAvailability(
            @PathVariable Long roomId, @RequestParam(required = false) LocalDate date) {
        if (date == null) {
            return availabilityService.getAvailabilityForToday(roomId);
        }
        return availabilityService.getAvailability(roomId, date);
    }
}
