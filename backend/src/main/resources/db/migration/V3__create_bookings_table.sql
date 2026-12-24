CREATE TABLE bookings (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_id         BIGINT       NOT NULL,
    title           VARCHAR(100) NOT NULL,
    organizer_email VARCHAR(254) NOT NULL,
    start_time      TIMESTAMPTZ  NOT NULL,
    end_time        TIMESTAMPTZ  NOT NULL,
    is_cancelled    BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT bookings_room_fk FOREIGN KEY (room_id) REFERENCES rooms (id),
    CONSTRAINT bookings_end_after_start CHECK (end_time > start_time)
);
