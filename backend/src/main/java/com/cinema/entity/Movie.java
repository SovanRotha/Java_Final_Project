package com.cinema.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "movies",
		indexes = {
			@Index(name = "idx_movies_status", columnList = "status"),
			@Index(name = "idx_movies_title", columnList = "title")
		}
)
@Check(constraints = "duration_min > 0")
public class Movie {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String title;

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

	public String getTitle() { return title; }
	public void setTitle(String title) { this.title = title; }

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

	public Instant getCreatedAt() { return createdAt; }
	public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
