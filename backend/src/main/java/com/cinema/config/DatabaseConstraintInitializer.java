package com.cinema.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Ensures PostgreSQL-specific partial unique constraints exist after Hibernate DDL runs.
 */
@Component
@Order(1)
public class DatabaseConstraintInitializer implements ApplicationRunner {

	private final JdbcTemplate jdbcTemplate;

	public DatabaseConstraintInitializer(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	@Override
	public void run(ApplicationArguments args) {
		jdbcTemplate.execute(
				"CREATE UNIQUE INDEX IF NOT EXISTS ux_booking_seats_active "
						+ "ON booking_seats (showtime_id, seat_id) WHERE active = true");
	}
}
