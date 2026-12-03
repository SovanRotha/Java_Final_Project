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
 * Represents a cinema hall inside a branch (2D, 3D, or VIP).
 */
@Entity
@Table(
		name = "halls",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_halls_cinema_name", columnNames = {"cinema_id", "name"})
		}
)
public class Hall {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "cinema_id", nullable = false)
	private Cinema cinema;

	@Column(nullable = false, length = 50)
	private String name;

	@Column(nullable = false, length = 20)
	private HallType type;

	@Column(name = "ticket_price", nullable = false)
	private Double ticketPrice;

	public Hall() {}

	public Hall(Cinema cinema, String name, HallType type, Double ticketPrice) {
		this.cinema = cinema;
		this.name = name;
		this.type = type;
		this.ticketPrice = ticketPrice;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Cinema getCinema() { return cinema; }
	public void setCinema(Cinema cinema) { this.cinema = cinema; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public HallType getType() { return type; }
	public void setType(HallType type) { this.type = type; }

	public Double getTicketPrice() { return ticketPrice; }
	public void setTicketPrice(Double ticketPrice) { this.ticketPrice = ticketPrice; }
}
