package com.cinema.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "bookings",
		indexes = {
			@Index(name = "idx_bookings_user_id", columnList = "user_id"),
			@Index(name = "idx_bookings_showtime_id", columnList = "showtime_id"),
			@Index(name = "idx_bookings_status", columnList = "status"),
			@Index(name = "idx_bookings_created_at", columnList = "created_at")
		}
)
@Check(constraints = "ticket_quantity > 0 AND ticket_price > 0 AND ticket_total >= 0 AND snack_total >= 0 AND total >= 0")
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

	@Column(name = "ticket_quantity", nullable = false)
	private Integer ticketQuantity;

	@Column(name = "ticket_price", nullable = false, precision = 6, scale = 2)
	private BigDecimal ticketPrice;

	@Column(name = "ticket_total", nullable = false, precision = 8, scale = 2)
	private BigDecimal ticketTotal;

	@Column(name = "snack_total", nullable = false, precision = 8, scale = 2)
	private BigDecimal snackTotal;

	@Column(nullable = false, precision = 8, scale = 2)
	private BigDecimal total;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_method", nullable = false, length = 20)
	private PaymentMethod paymentMethod;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private BookingStatus status = BookingStatus.CONFIRMED;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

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

	public Integer getTicketQuantity() { return ticketQuantity; }
	public void setTicketQuantity(Integer ticketQuantity) { this.ticketQuantity = ticketQuantity; }

	public BigDecimal getTicketPrice() { return ticketPrice; }
	public void setTicketPrice(BigDecimal ticketPrice) { this.ticketPrice = ticketPrice; }

	public BigDecimal getTicketTotal() { return ticketTotal; }
	public void setTicketTotal(BigDecimal ticketTotal) { this.ticketTotal = ticketTotal; }

	public BigDecimal getSnackTotal() { return snackTotal; }
	public void setSnackTotal(BigDecimal snackTotal) { this.snackTotal = snackTotal; }

	public BigDecimal getTotal() { return total; }
	public void setTotal(BigDecimal total) { this.total = total; }

	public PaymentMethod getPaymentMethod() { return paymentMethod; }
	public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

	public BookingStatus getStatus() { return status; }
	public void setStatus(BookingStatus status) { this.status = status; }

	public Instant getCreatedAt() { return createdAt; }
	public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
