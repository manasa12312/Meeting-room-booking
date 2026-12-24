CREATE TABLE rooms (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    capacity       INTEGER      NOT NULL,
    location       VARCHAR(100) NOT NULL,
    has_display    BOOLEAN      NOT NULL,
    has_whiteboard BOOLEAN      NOT NULL,
    has_video_call BOOLEAN      NOT NULL,
    CONSTRAINT rooms_name_unique UNIQUE (name),
    CONSTRAINT rooms_capacity_positive CHECK (capacity > 0)
);
