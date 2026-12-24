package com.example.roombooking.exception;

public class BookingAlreadyStartedException extends RuntimeException {

    public BookingAlreadyStartedException(Long bookingId) {
        super("Booking " + bookingId + " has already started");
    }
}
