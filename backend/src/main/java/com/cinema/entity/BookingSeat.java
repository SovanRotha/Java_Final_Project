package com.cinema.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Links booked seats to a booking and showtime; active=false releases a seat on cancellation while keeping history.
 */
@Entity
@Table(
		name = "booking_seats",
		indexes = {
			@Index(name = "idx_booking_seats_booking_id", columnList = "booking_id"),
			@Index(name = "idx_booking_seats_showtime_seat", columnList = "showtime_id, seat_id, active")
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

	@Column(nullable = false)
	private Boolean active = true;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Booking getBooking() { return booking; }
	public void setBooking(Booking booking) { this.booking = booking; }

	public Showtime getShowtime() { return showtime; }
	public void setShowtime(Showtime showtime) { this.showtime = showtime; }

	public Seat getSeat() { return seat; }
	public void setSeat(Seat seat) { this.seat = seat; }

	public Boolean getActive() { return active; }
	public void setActive(Boolean active) { this.active = active; }
}
