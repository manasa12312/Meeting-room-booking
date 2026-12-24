package com.example.roombooking.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.service.RoomService;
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

    @Autowired private MockMvc mockMvc;

    @MockitoBean private RoomService roomService;

    @Test
    void shouldReturnRoomsAsJson() throws Exception {
        // Arrange
        RoomResponse maple = new RoomResponse(1L, "Maple", 8, "Floor 2", true, true, false);
        when(roomService.getRooms()).thenReturn(List.of(maple));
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
}
