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
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "seats",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_seats_hall_label", columnNames = {"hall_id", "seat_label"}),
			@UniqueConstraint(name = "uk_seats_hall_row_num", columnNames = {"hall_id", "row_label", "seat_number"})
		},
		indexes = {
			@Index(name = "idx_seats_hall_id", columnList = "hall_id")
		}
)
@Check(constraints = "seat_number > 0")
public class Seat {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "hall_id", nullable = false)
	private Hall hall;

	@Column(name = "row_label", nullable = false, length = 2)
	private String rowLabel;

	@Column(name = "seat_number", nullable = false)
	private Integer seatNumber;

	@Column(name = "seat_label", nullable = false, length = 6)
	private String seatLabel;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Hall getHall() { return hall; }
	public void setHall(Hall hall) { this.hall = hall; }

	public String getRowLabel() { return rowLabel; }
	public void setRowLabel(String rowLabel) { this.rowLabel = rowLabel; }

	public Integer getSeatNumber() { return seatNumber; }
	public void setSeatNumber(Integer seatNumber) { this.seatNumber = seatNumber; }

	public String getSeatLabel() { return seatLabel; }
	public void setSeatLabel(String seatLabel) { this.seatLabel = seatLabel; }
}
