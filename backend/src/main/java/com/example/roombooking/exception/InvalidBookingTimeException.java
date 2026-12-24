package com.example.roombooking.exception;

/** The message is shown to users, so it must be written for them. */
public class InvalidBookingTimeException extends RuntimeException {

    public InvalidBookingTimeException(String userMessage) {
        super(userMessage);
    }
}
