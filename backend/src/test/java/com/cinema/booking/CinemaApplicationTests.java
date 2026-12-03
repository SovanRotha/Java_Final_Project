package com.cinema.booking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class CinemaApplicationTests {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Test
	void contextLoadsAndEightTablesExist() {
		List<String> tables = jdbcTemplate.queryForList(
				"SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
				String.class);

		List<String> expected = List.of(
				"booking_seats",
				"bookings",
				"cinemas",
				"halls",
				"movies",
				"seats",
				"showtimes",
				"users");
		assertTrue(tables.containsAll(expected), "Expected all 8 tables, found: " + tables);
		assertEquals(8, tables.size(), "Expected only the 8 simplified tables, found: " + tables);
	}
}
