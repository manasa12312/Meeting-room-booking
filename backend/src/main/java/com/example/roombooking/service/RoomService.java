package com.example.roombooking.service;

import com.example.roombooking.dto.RoomResponse;
import com.example.roombooking.repository.RoomRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public List<RoomResponse> getRooms() {
        return roomRepository.findAllByOrderByNameAsc().stream().map(RoomResponse::from).toList();
    }
}
