package com.cinema.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

/**
 * Represents a movie shown in the cinema.
 */
@Entity
@Table(name = "movies")
public class Movie {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String title;

	@Column(nullable = false, length = 100)
	private String genre = "Action";

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "duration_min", nullable = false)
	private Integer durationMin;

	@Column(name = "poster_url", length = 500)
	private String posterUrl;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 30)
	private MovieStatus status = MovieStatus.NOW_SHOWING;

	@Column(name = "release_date")
	private LocalDate releaseDate;

	public Movie() {}

	public Movie(String title, String genre, String description, Integer durationMin, String posterUrl, MovieStatus status, LocalDate releaseDate) {
		this.title = title;
		this.genre = genre;
		this.description = description;
		this.durationMin = durationMin;
		this.posterUrl = posterUrl;
		this.status = status;
		this.releaseDate = releaseDate;
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getTitle() { return title; }
	public void setTitle(String title) { this.title = title; }

	public String getGenre() { return genre; }
	public void setGenre(String genre) { this.genre = genre; }

	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }

	public Integer getDurationMin() { return durationMin; }
	public void setDurationMin(Integer durationMin) { this.durationMin = durationMin; }

	public String getPosterUrl() { return posterUrl; }
	public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

	public MovieStatus getStatus() { return status; }
	public void setStatus(MovieStatus status) { this.status = status; }

	public LocalDate getReleaseDate() { return releaseDate; }
	public void setReleaseDate(LocalDate releaseDate) { this.releaseDate = releaseDate; }
}
