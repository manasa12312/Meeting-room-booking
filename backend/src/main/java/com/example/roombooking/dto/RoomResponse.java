package com.example.roombooking.dto;

import com.example.roombooking.model.Room;

public record RoomResponse(
        Long id,
        String name,
        int capacity,
        String location,
        boolean hasDisplay,
        boolean hasWhiteboard,
        boolean hasVideoCall) {

    public static RoomResponse from(Room room) {
        return new RoomResponse(
                room.getId(),
                room.getName(),
                room.getCapacity(),
                room.getLocation(),
                room.hasDisplay(),
                room.hasWhiteboard(),
                room.hasVideoCall());
    }
}
