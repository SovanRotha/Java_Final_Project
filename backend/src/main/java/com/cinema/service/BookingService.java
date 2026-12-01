package com.cinema.service;

import com.cinema.dto.CinemaDtos.BookingDto;
import com.cinema.dto.CinemaDtos.BookingRequest;
import com.cinema.dto.CinemaDtos.DashboardDto;
import com.cinema.entity.Booking;
import com.cinema.entity.BookingSeat;
import com.cinema.entity.BookingStatus;
import com.cinema.entity.Role;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.User;
import com.cinema.exception.AppException;
import com.cinema.repository.BookingRepository;
import com.cinema.repository.BookingSeatRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import com.cinema.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles ticket booking, automatic price calculation, cancellation, and dashboard totals.
 */
@Service
@Transactional(readOnly = true)
public class BookingService {

	private final BookingRepository bookingRepository;
	private final BookingSeatRepository bookingSeatRepository;
	private final ShowtimeRepository showtimeRepository;
	private final SeatRepository seatRepository;
	private final MovieRepository movieRepository;
	private final UserRepository userRepository;

	public BookingService(
			BookingRepository bookingRepository,
			BookingSeatRepository bookingSeatRepository,
			ShowtimeRepository showtimeRepository,
			SeatRepository seatRepository,
			MovieRepository movieRepository,
			UserRepository userRepository) {
		this.bookingRepository = bookingRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.showtimeRepository = showtimeRepository;
		this.seatRepository = seatRepository;
		this.movieRepository = movieRepository;
		this.userRepository = userRepository;
	}

	@Transactional
	public BookingDto createBooking(User user, BookingRequest req) {
		Showtime showtime = showtimeRepository.findByIdWithDetails(req.showtimeId())
				.orElseThrow(() -> AppException.notFound("Showtime not found"));

		LocalDateTime showDateTime = LocalDateTime.of(showtime.getShowDate(), showtime.getStartTime());
		if (!showDateTime.isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Cannot book past showtimes");
		}

		List<Seat> selectedSeats = new ArrayList<>();
		List<String> labels = new ArrayList<>();
		for (Long seatId : req.seatIds()) {
			Seat seat = seatRepository.findById(seatId)
					.orElseThrow(() -> AppException.notFound("Seat not found"));
			if (!seat.getHall().getId().equals(showtime.getHall().getId())) {
				throw AppException.badRequest("Seat " + seat.getSeatLabel() + " does not belong to this hall");
			}
			if (bookingSeatRepository.existsByShowtimeIdAndSeatId(showtime.getId(), seat.getId())) {
				throw AppException.conflict("This seat is already booked. Please select another seat.");
			}
			if (!labels.contains(seat.getSeatLabel())) {
				selectedSeats.add(seat);
				labels.add(seat.getSeatLabel());
			}
		}

		double ticketPrice = showtime.getHall().getTicketPrice();
		int quantity = selectedSeats.size();
		double totalPrice = ticketPrice * quantity;

		Booking booking = new Booking();
		booking.setUser(user);
		booking.setShowtime(showtime);
		booking.setSeatLabels(String.join(", ", labels));
		booking.setTicketQuantity(quantity);
		booking.setTicketPrice(ticketPrice);
		booking.setTotalPrice(totalPrice);
		booking.setStatus(BookingStatus.CONFIRMED);
		Booking saved = bookingRepository.save(booking);

		List<BookingSeat> links = new ArrayList<>();
		for (Seat seat : selectedSeats) {
			links.add(new BookingSeat(saved, showtime, seat));
		}
		bookingSeatRepository.saveAll(links);

		return BookingDto.from(saved);
	}

	public List<BookingDto> getMyBookings(User user) {
		List<BookingDto> list = new ArrayList<>();
		for (Booking b : bookingRepository.findByUserIdWithDetails(user.getId())) {
			list.add(BookingDto.from(b));
		}
		return list;
	}

	public List<BookingDto> listAllBookings() {
		List<BookingDto> list = new ArrayList<>();
		for (Booking b : bookingRepository.findAllWithDetails()) {
			list.add(BookingDto.from(b));
		}
		return list;
	}

	public BookingDto getBooking(User requester, Long id) {
		Booking b = bookingRepository.findByIdWithDetails(id)
				.orElseThrow(() -> AppException.notFound("Booking not found"));
		if (!b.getUser().getId().equals(requester.getId()) && requester.getRole() != Role.ADMIN) {
			throw AppException.forbidden("You cannot view another customer's booking");
		}
		return BookingDto.from(b);
	}

	@Transactional
	public BookingDto cancelBooking(User requester, Long id) {
		Booking b = bookingRepository.findByIdWithDetails(id)
				.orElseThrow(() -> AppException.notFound("Booking not found"));

		if (!b.getUser().getId().equals(requester.getId()) && requester.getRole() != Role.ADMIN) {
			throw AppException.forbidden("You cannot cancel another customer's booking");
		}
		if (b.getStatus() == BookingStatus.CANCELLED) {
			throw AppException.conflict("Booking is already cancelled");
		}
		LocalDateTime showDateTime = LocalDateTime.of(b.getShowtime().getShowDate(), b.getShowtime().getStartTime());
		if (requester.getRole() != Role.ADMIN && !showDateTime.isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Cannot cancel a past showtime booking");
		}

		b.setStatus(BookingStatus.CANCELLED);
		bookingRepository.save(b);
		// Delete booking_seats rows so seats become available for other customers
		bookingSeatRepository.deleteByBookingId(b.getId());
		return BookingDto.from(b);
	}

	public DashboardDto getDashboard() {
		long totalMovies = movieRepository.count();
		long totalCustomers = userRepository.countByRole(Role.USER);
		List<Booking> all = bookingRepository.findAll();

		long totalBookings = all.size();
		double totalRevenue = 0.0;
		for (Booking b : all) {
			if (b.getStatus() == BookingStatus.CONFIRMED) {
				totalRevenue += b.getTotalPrice();
			}
		}
		return new DashboardDto(totalMovies, totalCustomers, totalBookings, totalRevenue);
	}
}
