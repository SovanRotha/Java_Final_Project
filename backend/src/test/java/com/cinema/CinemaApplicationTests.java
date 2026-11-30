package com.cinema;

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
	void contextLoadsAndAllThirteenTablesExist() {
		List<String> tables = jdbcTemplate.queryForList(
				"SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
				String.class);

		List<String> expected = List.of(
				"admin_logs",
				"booking_seats",
				"booking_snacks",
				"bookings",
				"cinemas",
				"halls",
				"movies",
				"payments",
				"seats",
				"showtimes",
				"snack_items",
				"user_sessions",
				"users");
		assertTrue(tables.containsAll(expected), "Expected all 13 tables, found: " + tables);
		assertEquals(13, expected.size());
	}
}
