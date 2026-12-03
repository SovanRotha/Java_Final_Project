package com.cinema.booking.dto;

import com.cinema.booking.entity.Booking;
import com.cinema.booking.entity.BookingStatus;
import com.cinema.booking.entity.Cinema;
import com.cinema.booking.entity.Hall;
import com.cinema.booking.entity.HallType;
import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.MovieStatus;
import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.Showtime;
import com.cinema.booking.entity.User;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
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
			@NotBlank(message = "Name is required")
			@Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
			String name,
			@NotBlank(message = "Email is required")
			@Email(message = "Invalid email format")
			@Size(max = 150, message = "Email must be at most 150 characters")
			String email,
			@NotBlank(message = "Password is required")
			@Size(min = 6, max = 100, message = "Password must be at least 6 characters")
			String password) {}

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
			@NotBlank(message = "Title is required")
			@Size(min = 2, max = 200, message = "Title must be between 2 and 200 characters")
			String title,
			@NotBlank(message = "Genre is required")
			@Size(min = 2, max = 100, message = "Genre must be between 2 and 100 characters")
			String genre,
			@Size(max = 2000, message = "Description must be at most 2000 characters")
			String description,
			@NotNull(message = "Duration is required")
			@Positive(message = "Duration must be positive")
			@Max(value = 500, message = "Duration cannot exceed 500 minutes")
			Integer durationMin,
			@Pattern(regexp = "^$|^https?://.+", message = "Poster URL must start with http:// or https://")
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
			@NotBlank(message = "Cinema name is required")
			@Size(min = 2, max = 100, message = "Cinema name must be between 2 and 100 characters")
			String name,
			@NotBlank(message = "Address is required")
			@Size(min = 5, max = 255, message = "Address must be between 5 and 255 characters")
			String address) {}

	public record CinemaDto(Long id, String name, String address) {
		public static CinemaDto from(Cinema c) {
			return new CinemaDto(c.getId(), c.getName(), c.getAddress());
		}
	}

	public record HallRequest(
			@NotNull(message = "Cinema is required") Long cinemaId,
			@NotBlank(message = "Hall name is required")
			@Size(min = 2, max = 50, message = "Hall name must be between 2 and 50 characters")
			String name,
			@NotNull(message = "Hall type is required") HallType type,
			@DecimalMin(value = "0.50", message = "Ticket price must be at least $0.50")
			@DecimalMax(value = "500.00", message = "Ticket price cannot exceed $500.00")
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
			@NotEmpty(message = "Please select at least one seat")
			@Size(max = 8, message = "You can select up to 8 seats per booking")
			List<Long> seatIds) {}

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
