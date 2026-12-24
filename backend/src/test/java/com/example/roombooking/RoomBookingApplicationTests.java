package com.example.roombooking;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class RoomBookingApplicationTests {

    private static final int CONNECTION_TIMEOUT_SECONDS = 5;

    @Autowired private DataSource dataSource;

    @Test
    void shouldConnectToDatabaseWhenApplicationStarts() throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            assertThat(connection.isValid(CONNECTION_TIMEOUT_SECONDS)).isTrue();
        }
    }
}
