package com.example.roombooking.model;

import java.time.LocalTime;

/** The booking hours and time steps from docs/domain-guide.md. */
public final class BookingRules {

    public static final LocalTime OPENING_TIME = LocalTime.of(8, 0);
    public static final LocalTime CLOSING_TIME = LocalTime.of(20, 0);
    public static final int STEP_MINUTES = 15;

    private BookingRules() {}
}
