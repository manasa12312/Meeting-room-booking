package com.example.roombooking.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.roombooking.dto.BookingResponse;
import com.example.roombooking.dto.CreateBookingRequest;
import com.example.roombooking.dto.OrganizerBookingsResponse;
import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.exception.BookingAlreadyCancelledException;
import com.example.roombooking.exception.BookingAlreadyStartedException;
import com.example.roombooking.exception.BookingConflictException;
import com.example.roombooking.exception.BookingInPastException;
import com.example.roombooking.exception.BookingNotFoundException;
import com.example.roombooking.exception.InvalidBookingTimeException;
import com.example.roombooking.exception.RoomNotFoundException;
import com.example.roombooking.service.BookingService;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@WebMvcTest(BookingController.class)
class BookingControllerTest {

    private static final String BOOKINGS_URL = "/api/v1/bookings";
    private static final String VALID_BOOKING =
            """
            {
              "roomId": 1,
              "date": "2026-12-28",
              "startTime": "10:00",
              "endTime": "11:00",
              "title": "Sprint planning",
              "organizerEmail": "asha@example.com"
            }
            """;
    private static final CreateBookingRequest VALID_REQUEST =
            new CreateBookingRequest(
                    1L,
                    LocalDate.of(2026, 12, 28),
                    LocalTime.of(10, 0),
                    LocalTime.of(11, 0),
                    "Sprint planning",
                    "asha@example.com");

    @Autowired private MockMvc mockMvc;

    @MockitoBean private BookingService bookingService;

    @Test
    void shouldReturnCreatedBooking() throws Exception {
        // Arrange
        RoomResponse maple = new RoomResponse(1L, "Maple", 8, "Floor 2", true, true, false);
        when(bookingService.createBooking(VALID_REQUEST))
                .thenReturn(
                        new BookingResponse(
                                7L,
                                maple,
                                VALID_REQUEST.date(),
                                VALID_REQUEST.startTime(),
                                VALID_REQUEST.endTime(),
                                VALID_REQUEST.title(),
                                false,
                                true));
        String expectedJson =
                """
                {
                  "id": 7,
                  "room": {
                    "id": 1,
                    "name": "Maple",
                    "capacity": 8,
                    "location": "Floor 2",
                    "hasDisplay": true,
                    "hasWhiteboard": true,
                    "hasVideoCall": false
                  },
                  "date": "2026-12-28",
                  "startTime": "10:00",
                  "endTime": "11:00",
                  "title": "Sprint planning",
                  "isCancelled": false,
                  "canCancel": true
                }
                """;

        // Act and assert
        postBooking(VALID_BOOKING)
                .andExpect(status().isCreated())
                .andExpect(content().json(expectedJson, JsonCompareMode.STRICT));
    }

    @Test
    void shouldReturnConflictWhenTimesOverlap() throws Exception {
        when(bookingService.createBooking(any())).thenThrow(new BookingConflictException(1L));

        postBooking(VALID_BOOKING)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("BOOKING_CONFLICT"));
    }

    @Test
    void shouldReturnBadRequestWhenBookingIsInPast() throws Exception {
        when(bookingService.createBooking(any())).thenThrow(new BookingInPastException());

        postBooking(VALID_BOOKING)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BOOKING_IN_PAST"));
    }

    @Test
    void shouldReturnBadRequestWhenTimesBreakRules() throws Exception {
        when(bookingService.createBooking(any()))
                .thenThrow(new InvalidBookingTimeException("Use other times."));

        postBooking(VALID_BOOKING)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_BOOKING_TIME"))
                .andExpect(jsonPath("$.message").value("Use other times."));
    }

    @Test
    void shouldReturnNotFoundWhenRoomDoesNotExist() throws Exception {
        when(bookingService.createBooking(any())).thenThrow(new RoomNotFoundException(1L));

        postBooking(VALID_BOOKING)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("ROOM_NOT_FOUND"));
    }

    @ParameterizedTest(name = "{2}")
    @CsvSource({
        "'\"roomId\": 1', '\"roomId\": null', Choose a room.",
        "'\"2026-12-28\"', null, Choose a date.",
        "'\"10:00\"', null, Choose a start time.",
        "'\"11:00\"', null, Choose an end time.",
        "Sprint planning, ' ', Enter a title.",
        "asha@example.com, asha, 'Enter a full email, like asha@example.com.'"
    })
    void shouldReturnBadRequestWhenFieldIsMissingOrWrong(
            String validPart, String wrongPart, String expectedMessage) throws Exception {
        postBooking(VALID_BOOKING.replace(validPart, wrongPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.message").value(expectedMessage));
    }

    @Test
    void shouldReturnBadRequestWhenTitleIsTooLong() throws Exception {
        postBooking(VALID_BOOKING.replace("Sprint planning", "a".repeat(101)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void shouldReturnBadRequestWhenBodyIsMalformed() throws Exception {
        postBooking("{ not json")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    private ResultActions postBooking(String body) throws Exception {
        return mockMvc.perform(
                post(BOOKINGS_URL).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void shouldReturnOrganizerBookings() throws Exception {
        when(bookingService.getOrganizerBookings("asha@example.com"))
                .thenReturn(new OrganizerBookingsResponse(List.of(), List.of()));

        mockMvc.perform(get(BOOKINGS_URL).param("organizerEmail", "asha@example.com"))
                .andExpect(status().isOk())
                .andExpect(
                        content().json("{\"upcoming\": [], \"past\": []}", JsonCompareMode.STRICT));
    }

    @Test
    void shouldRejectListingWhenEmailIsMissing() throws Exception {
        mockMvc.perform(get(BOOKINGS_URL))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.message").value("Enter your email."));
    }

    @Test
    void shouldReturnNoContentWhenBookingIsCancelled() throws Exception {
        cancelBookingSeven().andExpect(status().isNoContent());

        verify(bookingService).cancelBooking(7L, "asha@example.com");
    }

    @Test
    void shouldReturnNotFoundWhenBookingIsNotTheirs() throws Exception {
        doThrow(new BookingNotFoundException(7L)).when(bookingService).cancelBooking(any(), any());

        cancelBookingSeven()
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("BOOKING_NOT_FOUND"));
    }

    @Test
    void shouldReturnConflictWhenBookingIsAlreadyCancelled() throws Exception {
        doThrow(new BookingAlreadyCancelledException(7L))
                .when(bookingService)
                .cancelBooking(any(), any());

        cancelBookingSeven()
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("BOOKING_ALREADY_CANCELLED"));
    }

    @Test
    void shouldReturnConflictWhenBookingHasStarted() throws Exception {
        doThrow(new BookingAlreadyStartedException(7L))
                .when(bookingService)
                .cancelBooking(any(), any());

        cancelBookingSeven()
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("BOOKING_ALREADY_STARTED"));
    }

    private ResultActions cancelBookingSeven() throws Exception {
        return mockMvc.perform(
                delete(BOOKINGS_URL + "/7").param("organizerEmail", "asha@example.com"));
    }
}
