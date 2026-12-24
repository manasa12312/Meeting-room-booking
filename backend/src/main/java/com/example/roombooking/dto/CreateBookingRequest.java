package com.example.roombooking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

/** The date and times are in office time. */
public record CreateBookingRequest(
        @NotNull(message = "Choose a room.") Long roomId,
        @NotNull(message = "Choose a date.") LocalDate date,
        @NotNull(message = "Choose a start time.") LocalTime startTime,
        @NotNull(message = "Choose an end time.") LocalTime endTime,
        @NotBlank(message = "Enter a title.")
                @Size(
                        max = MAX_TITLE_LENGTH,
                        message = "Use 100 characters or fewer for the title.")
                String title,
        @NotBlank(message = "Enter your email.")
                @Email(message = "Enter a full email, like asha@example.com.")
                @Size(
                        max = MAX_EMAIL_LENGTH,
                        message = "Use 254 characters or fewer for the email.")
                String organizerEmail) {

    // These match the column sizes in the bookings table.
    private static final int MAX_TITLE_LENGTH = 100;
    private static final int MAX_EMAIL_LENGTH = 254;
}
