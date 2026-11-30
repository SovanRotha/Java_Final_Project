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
import java.math.BigDecimal;
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "booking_snacks",
		indexes = {
			@Index(name = "idx_booking_snacks_booking_id", columnList = "booking_id"),
			@Index(name = "idx_booking_snacks_snack_item_id", columnList = "snack_item_id")
		}
)
@Check(constraints = "quantity > 0 AND unit_price > 0")
public class BookingSnack {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "booking_id", nullable = false)
	private Booking booking;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "snack_item_id", nullable = false)
	private SnackItem snackItem;

	@Column(name = "item_name", nullable = false, length = 120)
	private String itemName;

	@Column(nullable = false)
	private Integer quantity;

	@Column(name = "unit_price", nullable = false, precision = 6, scale = 2)
	private BigDecimal unitPrice;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Booking getBooking() { return booking; }
	public void setBooking(Booking booking) { this.booking = booking; }

	public SnackItem getSnackItem() { return snackItem; }
	public void setSnackItem(SnackItem snackItem) { this.snackItem = snackItem; }

	public String getItemName() { return itemName; }
	public void setItemName(String itemName) { this.itemName = itemName; }

	public Integer getQuantity() { return quantity; }
	public void setQuantity(Integer quantity) { this.quantity = quantity; }

	public BigDecimal getUnitPrice() { return unitPrice; }
	public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
}
