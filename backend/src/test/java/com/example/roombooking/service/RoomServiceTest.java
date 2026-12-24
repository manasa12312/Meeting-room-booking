package com.example.roombooking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.model.Room;
import com.example.roombooking.repository.RoomRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RoomServiceTest {

    @Mock private RoomRepository roomRepository;

    @InjectMocks private RoomService roomService;

    @Test
    void shouldReturnEveryRoomDetailWhenRoomsExist() {
        // Arrange
        Room maple = new Room(1L, "Maple", 8, "Floor 2", true, true, false);
        when(roomRepository.findAllByOrderByNameAsc()).thenReturn(List.of(maple));

        // Act
        List<RoomResponse> rooms = roomService.getRooms();

        // Assert
        assertThat(rooms)
                .containsExactly(new RoomResponse(1L, "Maple", 8, "Floor 2", true, true, false));
    }
}
