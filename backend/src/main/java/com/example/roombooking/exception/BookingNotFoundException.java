package com.example.roombooking.exception;

public class BookingNotFoundException extends RuntimeException {

    public BookingNotFoundException(Long bookingId) {
        super("No booking with id " + bookingId + " for this organizer");
    }
}
