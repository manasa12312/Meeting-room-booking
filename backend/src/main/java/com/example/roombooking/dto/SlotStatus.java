package com.example.roombooking.dto;

public enum SlotStatus {
    FREE,
    BOOKED,
    /** Nobody booked it, but it is too late to book it now. */
    PASSED
}
