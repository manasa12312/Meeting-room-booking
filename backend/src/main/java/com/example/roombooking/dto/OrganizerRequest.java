package com.example.roombooking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** Says whose bookings a request is about. There is no login, so this is not real security. */
public record OrganizerRequest(
        @NotBlank(message = "Enter your email.")
                @Email(message = "Enter a full email, like asha@example.com.")
                String organizerEmail) {}
