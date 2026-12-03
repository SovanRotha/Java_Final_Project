package com.cinema.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * Represents one seat inside a hall (for example: A1..D6 or V1..V8).
 */
@Entity
@Table(
		name = "seats",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_seats_hall_label", columnNames = {"hall_id", "seat_label"})
		}
)
public class Seat {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "hall_id", nullable = false)
	private Hall hall;

	@Column(name = "seat_label", nullable = false, length = 6)
	private String seatLabel;

	public Seat() {}

	public Seat(Hall hall, String seatLabel) {
		this.hall = hall;
		this.seatLabel = seatLabel;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Hall getHall() { return hall; }
	public void setHall(Hall hall) { this.hall = hall; }

	public String getSeatLabel() { return seatLabel; }
	public void setSeatLabel(String seatLabel) { this.seatLabel = seatLabel; }
}
