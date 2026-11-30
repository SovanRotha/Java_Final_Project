package com.cinema.dto;

import com.cinema.entity.Cinema;
import com.cinema.entity.Hall;
import com.cinema.entity.HallType;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.SnackCategory;
import com.cinema.entity.SnackItem;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public final class CatalogDtos {

	private CatalogDtos() {}

	public record MovieRequest(
			@NotBlank(message = "Title is required")
			@Size(max = 200)
			String title,
			String description,
			@NotNull(message = "Duration is required")
			@Positive(message = "Duration must be positive")
			Integer durationMin,
			@Size(max = 500)
			String posterUrl,
			MovieStatus status,
			LocalDate releaseDate) {}

	public record MovieDto(
			Long id,
			String title,
			String description,
			Integer durationMin,
			String posterUrl,
			MovieStatus status,
			LocalDate releaseDate,
			Instant createdAt) {

		public static MovieDto from(Movie m) {
			return new MovieDto(
					m.getId(), m.getTitle(), m.getDescription(), m.getDurationMin(),
					m.getPosterUrl(), m.getStatus(), m.getReleaseDate(), m.getCreatedAt());
		}
	}

	public record CinemaRequest(
			@NotBlank(message = "Cinema name is required")
			@Size(max = 100)
			String name,
			@NotBlank(message = "Address is required")
			@Size(max = 255)
			String address) {}

	public record CinemaDto(Long id, String name, String address) {
		public static CinemaDto from(Cinema c) {
			return new CinemaDto(c.getId(), c.getName(), c.getAddress());
		}
	}

	public record HallRequest(
			@NotNull(message = "Cinema ID is required")
			Long cinemaId,
			@NotBlank(message = "Hall name is required")
			@Size(max = 50)
			String name,
			@NotNull(message = "Hall type is required")
			HallType type,
			@NotNull(message = "Ticket price is required")
			@DecimalMin(value = "0.01", message = "Ticket price must be positive")
			BigDecimal ticketPrice,
			Boolean isVip) {}

	public record HallDto(
			Long id,
			Long cinemaId,
			String cinemaName,
			String name,
			HallType type,
			BigDecimal ticketPrice,
			Boolean isVip) {

		public static HallDto from(Hall h) {
			return new HallDto(
					h.getId(),
					h.getCinema().getId(),
					h.getCinema().getName(),
					h.getName(),
					h.getType(),
					h.getTicketPrice(),
					h.getIsVip());
		}
	}

	public record SeatRequest(
			@NotNull(message = "Hall ID is required")
			Long hallId,
			@NotBlank(message = "Row label is required")
			@Size(max = 2)
			String rowLabel,
			@NotNull(message = "Seat number is required")
			@Positive(message = "Seat number must be positive")
			Integer seatNumber,
			@Size(max = 6)
			String seatLabel) {}

	public record GenerateSeatsRequest(
			@NotNull(message = "Hall ID is required")
			Long hallId,
			@NotNull @Min(1) @Max(15)
			Integer rows,
			@NotNull @Min(1) @Max(20)
			Integer seatsPerRow,
			Boolean vipNaming) {}

	public record SeatDto(Long id, Long hallId, String rowLabel, Integer seatNumber, String seatLabel) {
		public static SeatDto from(Seat s) {
			return new SeatDto(s.getId(), s.getHall().getId(), s.getRowLabel(), s.getSeatNumber(), s.getSeatLabel());
		}
	}

	public record ShowtimeSeatDto(Long seatId, String seatLabel, String rowLabel, Integer seatNumber, boolean available) {}

	public record ShowtimeRequest(
			@NotNull(message = "Movie ID is required")
			Long movieId,
			@NotNull(message = "Hall ID is required")
			Long hallId,
			@NotNull(message = "Show date is required")
			LocalDate showDate,
			@NotNull(message = "Start time is required")
			LocalTime startTime) {}

	public record ShowtimeDto(
			Long id,
			Long movieId,
			String movieTitle,
			Integer movieDurationMin,
			String moviePosterUrl,
			Long hallId,
			String hallName,
			HallType hallType,
			BigDecimal ticketPrice,
			Boolean isVip,
			Long cinemaId,
			String cinemaName,
			String cinemaAddress,
			LocalDate showDate,
			LocalTime startTime) {

		public static ShowtimeDto from(Showtime st) {
			Hall h = st.getHall();
			Cinema c = h.getCinema();
			Movie m = st.getMovie();
			return new ShowtimeDto(
					st.getId(),
					m.getId(), m.getTitle(), m.getDurationMin(), m.getPosterUrl(),
					h.getId(), h.getName(), h.getType(), h.getTicketPrice(), h.getIsVip(),
					c.getId(), c.getName(), c.getAddress(),
					st.getShowDate(), st.getStartTime());
		}
	}

	public record SnackRequest(
			@NotBlank(message = "Snack name is required")
			@Size(max = 100)
			String name,
			@NotNull(message = "Category is required")
			SnackCategory category,
			@NotBlank(message = "Size is required")
			@Size(max = 20)
			String size,
			@NotNull(message = "Price is required")
			@DecimalMin(value = "0.01", message = "Price must be positive")
			BigDecimal price,
			Boolean active) {}

	public record SnackDto(Long id, String name, SnackCategory category, String size, BigDecimal price, Boolean active) {
		public static SnackDto from(SnackItem item) {
			return new SnackDto(
					item.getId(), item.getName(), item.getCategory(),
					item.getSize(), item.getPrice(), item.getActive());
		}
	}
}
