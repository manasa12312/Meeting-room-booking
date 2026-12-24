package com.example.roombooking.exception;

public class BookingConflictException extends RuntimeException {

    public BookingConflictException(Long roomId) {
        super("Room " + roomId + " is already booked for some of that time");
    }
}
