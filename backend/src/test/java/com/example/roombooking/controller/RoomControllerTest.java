package com.example.roombooking.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.roombooking.dto.RoomAvailabilityResponse;
import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.dto.SlotStatus;
import com.example.roombooking.dto.TimeSlotResponse;
import com.example.roombooking.exception.RoomNotFoundException;
import com.example.roombooking.service.AvailabilityService;
import com.example.roombooking.service.RoomService;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RoomController.class)
class RoomControllerTest {

    private static final String ROOMS_URL = "/api/v1/rooms";
    private static final String AVAILABILITY_URL = "/api/v1/rooms/{roomId}/availability";
    private static final RoomResponse MAPLE =
            new RoomResponse(1L, "Maple", 8, "Floor 2", true, true, false);
    private static final LocalDate MONDAY = LocalDate.of(2026, 12, 28);

    @Autowired private MockMvc mockMvc;

    @MockitoBean private RoomService roomService;

    @MockitoBean private AvailabilityService availabilityService;

    @Test
    void shouldReturnRoomsAsJson() throws Exception {
        // Arrange
        when(roomService.getRooms()).thenReturn(List.of(MAPLE));
        String expectedJson =
                """
                [{
                  "id": 1,
                  "name": "Maple",
                  "capacity": 8,
                  "location": "Floor 2",
                  "hasDisplay": true,
                  "hasWhiteboard": true,
                  "hasVideoCall": false
                }]
                """;

        // Act and assert
        mockMvc.perform(get(ROOMS_URL))
                .andExpect(status().isOk())
                .andExpect(content().json(expectedJson, JsonCompareMode.STRICT));
    }

    @Test
    void shouldHideTechnicalDetailsWhenSomethingFails() throws Exception {
        // Arrange
        when(roomService.getRooms()).thenThrow(new IllegalStateException("database password"));

        // Act and assert
        mockMvc.perform(get(ROOMS_URL))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.message").value("Something went wrong. Please try again."))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void shouldReturnSameErrorShapeWhenUrlIsUnknown() throws Exception {
        mockMvc.perform(get("/api/v1/unknown"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void shouldReturnSameErrorShapeWhenMethodIsNotAllowed() throws Exception {
        mockMvc.perform(post(ROOMS_URL))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
    }

    @Test
    void shouldReturnSlotsForRoomAndDate() throws Exception {
        // Arrange
        TimeSlotResponse bookedSlot =
                new TimeSlotResponse(
                        LocalTime.of(10, 0),
                        LocalTime.of(11, 0),
                        SlotStatus.BOOKED,
                        "Sprint planning");
        when(availabilityService.getAvailability(1L, MONDAY))
                .thenReturn(
                        new RoomAvailabilityResponse(
                                MAPLE, MONDAY, LocalTime.of(8, 0), List.of(bookedSlot)));
        String expectedJson =
                """
                {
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
                  "firstBookableTime": "08:00",
                  "slots": [{
                    "startTime": "10:00",
                    "endTime": "11:00",
                    "status": "BOOKED",
                    "title": "Sprint planning"
                  }]
                }
                """;

        // Act and assert
        mockMvc.perform(get(AVAILABILITY_URL, 1).param("date", "2026-12-28"))
                .andExpect(status().isOk())
                .andExpect(content().json(expectedJson, JsonCompareMode.STRICT));
    }

    @Test
    void shouldReturnTodayWhenDateIsLeftOut() throws Exception {
        // Arrange
        when(availabilityService.getAvailabilityForToday(1L))
                .thenReturn(
                        new RoomAvailabilityResponse(MAPLE, MONDAY, LocalTime.of(8, 0), List.of()));

        // Act and assert
        mockMvc.perform(get(AVAILABILITY_URL, 1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value("2026-12-28"));
    }

    @Test
    void shouldReturnNotFoundWhenRoomDoesNotExist() throws Exception {
        // Arrange
        when(availabilityService.getAvailability(99L, MONDAY))
                .thenThrow(new RoomNotFoundException(99L));

        // Act and assert
        mockMvc.perform(get(AVAILABILITY_URL, 99).param("date", "2026-12-28"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("ROOM_NOT_FOUND"));
    }

    @Test
    void shouldReturnNotFoundWhenRoomIdIsNotANumber() throws Exception {
        mockMvc.perform(get(AVAILABILITY_URL, "abc"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void shouldReturnBadRequestWhenDateIsNotADate() throws Exception {
        mockMvc.perform(get(AVAILABILITY_URL, 1).param("date", "soon"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }
}
