package com.cinema.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Stores a customer's ticket booking.
 */
@Entity
@Table(name = "bookings")
public class Booking {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "showtime_id", nullable = false)
	private Showtime showtime;

	@Column(name = "seat_labels", nullable = false, length = 255)
	private String seatLabels;

	@Column(name = "ticket_quantity", nullable = false)
	private Integer ticketQuantity;

	@Column(name = "ticket_price", nullable = false)
	private Double ticketPrice;

	@Column(name = "total_price", nullable = false)
	private Double totalPrice;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private BookingStatus status = BookingStatus.CONFIRMED;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	public Booking() {}

	@PrePersist
	void onCreate() {
		if (createdAt == null) {
			createdAt = Instant.now();
		}
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public User getUser() { return user; }
	public void setUser(User user) { this.user = user; }

	public Showtime getShowtime() { return showtime; }
	public void setShowtime(Showtime showtime) { this.showtime = showtime; }

	public String getSeatLabels() { return seatLabels; }
	public void setSeatLabels(String seatLabels) { this.seatLabels = seatLabels; }

	public Integer getTicketQuantity() { return ticketQuantity; }
	public void setTicketQuantity(Integer ticketQuantity) { this.ticketQuantity = ticketQuantity; }

	public Double getTicketPrice() { return ticketPrice; }
	public void setTicketPrice(Double ticketPrice) { this.ticketPrice = ticketPrice; }

	public Double getTotalPrice() { return totalPrice; }
	public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }

	public BookingStatus getStatus() { return status; }
	public void setStatus(BookingStatus status) { this.status = status; }

	public Instant getCreatedAt() { return createdAt; }
	public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
