package com.example.roombooking.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private int capacity;
    private String location;
    private boolean hasDisplay;
    private boolean hasWhiteboard;
    private boolean hasVideoCall;

    /** JPA needs an empty constructor to build rooms from table rows. */
    protected Room() {}

    public Room(
            Long id,
            String name,
            int capacity,
            String location,
            boolean hasDisplay,
            boolean hasWhiteboard,
            boolean hasVideoCall) {
        this.id = id;
        this.name = name;
        this.capacity = capacity;
        this.location = location;
        this.hasDisplay = hasDisplay;
        this.hasWhiteboard = hasWhiteboard;
        this.hasVideoCall = hasVideoCall;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getCapacity() {
        return capacity;
    }

    public String getLocation() {
        return location;
    }

    public boolean hasDisplay() {
        return hasDisplay;
    }

    public boolean hasWhiteboard() {
        return hasWhiteboard;
    }

    public boolean hasVideoCall() {
        return hasVideoCall;
    }
}
