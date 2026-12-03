package com.cinema.booking.entity;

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
 * Tracks seats currently reserved for a showtime.
 * Rows are deleted when a booking is cancelled so those seats become available again.
 */
@Entity
@Table(
		name = "booking_seats",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_booking_seats_showtime_seat", columnNames = {"showtime_id", "seat_id"})
		}
)
public class BookingSeat {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "booking_id", nullable = false)
	private Booking booking;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "showtime_id", nullable = false)
	private Showtime showtime;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "seat_id", nullable = false)
	private Seat seat;

	public BookingSeat() {}

	public BookingSeat(Booking booking, Showtime showtime, Seat seat) {
		this.booking = booking;
		this.showtime = showtime;
		this.seat = seat;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Booking getBooking() { return booking; }
	public void setBooking(Booking booking) { this.booking = booking; }

	public Showtime getShowtime() { return showtime; }
	public void setShowtime(Showtime showtime) { this.showtime = showtime; }

	public Seat getSeat() { return seat; }
	public void setSeat(Seat seat) { this.seat = seat; }
}
