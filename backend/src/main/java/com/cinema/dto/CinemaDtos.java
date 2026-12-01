package com.cinema.dto;

import com.cinema.entity.Booking;
import com.cinema.entity.BookingStatus;
import com.cinema.entity.Cinema;
import com.cinema.entity.Hall;
import com.cinema.entity.HallType;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Role;
import com.cinema.entity.Showtime;
import com.cinema.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Request and response DTOs shared across the simplified Cinema Booking API.
 */
public final class CinemaDtos {

	private CinemaDtos() {}

	// ----- Auth & Users -----
	public record RegisterRequest(
			@NotBlank(message = "Name is required") String name,
			@NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
			@NotBlank(message = "Password is required") @Size(min = 6, message = "Password must be at least 6 characters") String password) {}

	public record LoginRequest(
			@NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
			@NotBlank(message = "Password is required") String password) {}

	public record UserDto(Long id, String name, String email, Role role, Instant createdAt) {
		public static UserDto from(User u) {
			return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getCreatedAt());
		}
	}

	// ----- Movies -----
	public record MovieRequest(
			@NotBlank(message = "Title is required") String title,
			@NotBlank(message = "Genre is required") String genre,
			String description,
			@NotNull(message = "Duration is required") @Positive(message = "Duration must be positive") Integer durationMin,
			String posterUrl,
			MovieStatus status,
			LocalDate releaseDate) {}

	public record MovieDto(
			Long id, String title, String genre, String description,
			Integer durationMin, String posterUrl, MovieStatus status, LocalDate releaseDate) {
		public static MovieDto from(Movie m) {
			return new MovieDto(
					m.getId(), m.getTitle(), m.getGenre(), m.getDescription(),
					m.getDurationMin(), m.getPosterUrl(), m.getStatus(), m.getReleaseDate());
		}
	}

	// ----- Cinemas & Halls -----
	public record CinemaRequest(
			@NotBlank(message = "Cinema name is required") String name,
			@NotBlank(message = "Address is required") String address) {}

	public record CinemaDto(Long id, String name, String address) {
		public static CinemaDto from(Cinema c) {
			return new CinemaDto(c.getId(), c.getName(), c.getAddress());
		}
	}

	public record HallRequest(
			@NotNull(message = "Cinema is required") Long cinemaId,
			@NotBlank(message = "Hall name is required") String name,
			@NotNull(message = "Hall type is required") HallType type,
			Double ticketPrice) {}

	public record HallDto(Long id, Long cinemaId, String cinemaName, String name, HallType type, Double ticketPrice) {
		public static HallDto from(Hall h) {
			return new HallDto(
					h.getId(), h.getCinema().getId(), h.getCinema().getName(),
					h.getName(), h.getType(), h.getTicketPrice());
		}
	}

	// ----- Seats & Showtimes -----
	public record SeatStatusDto(Long seatId, String seatLabel, boolean available) {}

	public record ShowtimeRequest(
			@NotNull(message = "Movie is required") Long movieId,
			@NotNull(message = "Hall is required") Long hallId,
			@NotNull(message = "Show date is required") LocalDate showDate,
			@NotNull(message = "Start time is required") LocalTime startTime) {}

	public record ShowtimeDto(
			Long id,
			Long movieId,
			String movieTitle,
			String moviePosterUrl,
			Long cinemaId,
			String cinemaName,
			Long hallId,
			String hallName,
			HallType hallType,
			Double ticketPrice,
			LocalDate showDate,
			LocalTime startTime) {
		public static ShowtimeDto from(Showtime s) {
			Hall h = s.getHall();
			Cinema c = h.getCinema();
			Movie m = s.getMovie();
			return new ShowtimeDto(
					s.getId(), m.getId(), m.getTitle(), m.getPosterUrl(),
					c.getId(), c.getName(), h.getId(), h.getName(), h.getType(), h.getTicketPrice(),
					s.getShowDate(), s.getStartTime());
		}
	}

	// ----- Bookings & Dashboard -----
	public record BookingRequest(
			@NotNull(message = "Showtime is required") Long showtimeId,
			@NotEmpty(message = "Please select at least one seat") List<Long> seatIds) {}

	public record BookingDto(
			Long id,
			String bookingCode,
			Long userId,
			String userName,
			String userEmail,
			Long showtimeId,
			String movieTitle,
			String moviePosterUrl,
			String cinemaName,
			String hallName,
			HallType hallType,
			LocalDate showDate,
			LocalTime startTime,
			String seatLabels,
			Integer ticketQuantity,
			Double ticketPrice,
			Double totalPrice,
			BookingStatus status,
			Instant createdAt) {
		public static BookingDto from(Booking b) {
			Showtime s = b.getShowtime();
			Hall h = s.getHall();
			return new BookingDto(
					b.getId(),
					"BK" + (1000 + b.getId()),
					b.getUser().getId(),
					b.getUser().getName(),
					b.getUser().getEmail(),
					s.getId(),
					s.getMovie().getTitle(),
					s.getMovie().getPosterUrl(),
					h.getCinema().getName(),
					h.getName(),
					h.getType(),
					s.getShowDate(),
					s.getStartTime(),
					b.getSeatLabels(),
					b.getTicketQuantity(),
					b.getTicketPrice(),
					b.getTotalPrice(),
					b.getStatus(),
					b.getCreatedAt());
		}
	}

	public record DashboardDto(long totalMovies, long totalCustomers, long totalBookings, double totalRevenue) {}
}
