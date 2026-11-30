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
import jakarta.persistence.UniqueConstraint;
import java.math.BigDecimal;
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "halls",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_halls_cinema_name", columnNames = {"cinema_id", "name"})
		},
		indexes = {
			@Index(name = "idx_halls_cinema_id", columnList = "cinema_id")
		}
)
@Check(constraints = "ticket_price > 0")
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

	@Column(name = "ticket_price", nullable = false, precision = 6, scale = 2)
	private BigDecimal ticketPrice;

	@Column(name = "is_vip", nullable = false)
	private Boolean isVip = false;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Cinema getCinema() { return cinema; }
	public void setCinema(Cinema cinema) { this.cinema = cinema; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public HallType getType() { return type; }
	public void setType(HallType type) { this.type = type; }

	public BigDecimal getTicketPrice() { return ticketPrice; }
	public void setTicketPrice(BigDecimal ticketPrice) { this.ticketPrice = ticketPrice; }

	public Boolean getIsVip() { return isVip; }
	public void setIsVip(Boolean isVip) { this.isVip = isVip; }
}
