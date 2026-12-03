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
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Represents one movie screening in a hall at a specific date and time.
 */
@Entity
@Table(
		name = "showtimes",
		uniqueConstraints = {
			@UniqueConstraint(name = "uk_showtimes_hall_date_time", columnNames = {"hall_id", "show_date", "start_time"})
		}
)
public class Showtime {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "movie_id", nullable = false)
	private Movie movie;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "hall_id", nullable = false)
	private Hall hall;

	@Column(name = "show_date", nullable = false)
	private LocalDate showDate;

	@Column(name = "start_time", nullable = false)
	private LocalTime startTime;

	public Showtime() {}

	public Showtime(Movie movie, Hall hall, LocalDate showDate, LocalTime startTime) {
		this.movie = movie;
		this.hall = hall;
		this.showDate = showDate;
		this.startTime = startTime;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public Movie getMovie() { return movie; }
	public void setMovie(Movie movie) { this.movie = movie; }

	public Hall getHall() { return hall; }
	public void setHall(Hall hall) { this.hall = hall; }

	public LocalDate getShowDate() { return showDate; }
	public void setShowDate(LocalDate showDate) { this.showDate = showDate; }

	public LocalTime getStartTime() { return startTime; }
	public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
}
