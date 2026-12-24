package com.example.roombooking.exception;

public class BookingInPastException extends RuntimeException {

    public BookingInPastException() {
        super("The booking starts before now");
    }
}
