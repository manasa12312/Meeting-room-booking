package com.example.roombooking;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class RoomBookingApplication {

    public static void main(String[] args) {
        SpringApplication.run(RoomBookingApplication.class, args);
    }

    /** One clock for the whole app, so "now" and "today" always mean office time. */
    @Bean
    public Clock officeClock(@Value("${booking.office-time-zone}") ZoneId officeTimeZone) {
        return Clock.system(officeTimeZone);
    }
}
