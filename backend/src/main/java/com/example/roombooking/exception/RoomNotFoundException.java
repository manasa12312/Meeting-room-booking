package com.example.roombooking.exception;

public class RoomNotFoundException extends RuntimeException {

    public RoomNotFoundException(Long roomId) {
        super("No room with id " + roomId);
    }
}
