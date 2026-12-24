package com.example.roombooking.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.roombooking.TestcontainersConfiguration;
import com.example.roombooking.model.Room;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
class RoomRepositoryTest {

    @Autowired private RoomRepository roomRepository;

    @Test
    void shouldReturnSampleRoomsInNameOrder() {
        List<Room> rooms = roomRepository.findAllByOrderByNameAsc();

        assertThat(rooms)
                .extracting(Room::getName)
                .containsExactly("Birch", "Cedar", "Juniper", "Maple", "Oak", "Willow");
    }
}
