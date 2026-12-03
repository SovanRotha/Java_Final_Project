package com.cinema.booking.service;

import com.cinema.booking.dto.CinemaDtos.BookingDto;
import com.cinema.booking.dto.CinemaDtos.BookingRequest;
import com.cinema.booking.dto.CinemaDtos.DashboardDto;
import com.cinema.booking.entity.Booking;
import com.cinema.booking.entity.BookingSeat;
import com.cinema.booking.entity.BookingStatus;
import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.Seat;
import com.cinema.booking.entity.Showtime;
import com.cinema.booking.entity.User;
import com.cinema.booking.exception.AppException;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.BookingSeatRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.UserRepository;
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
	private final FileStorageService fileStorageService;

	public BookingService(
			BookingRepository bookingRepository,
			BookingSeatRepository bookingSeatRepository,
			ShowtimeRepository showtimeRepository,
			SeatRepository seatRepository,
			MovieRepository movieRepository,
			UserRepository userRepository,
			FileStorageService fileStorageService) {
		this.bookingRepository = bookingRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.showtimeRepository = showtimeRepository;
		this.seatRepository = seatRepository;
		this.movieRepository = movieRepository;
		this.userRepository = userRepository;
		this.fileStorageService = fileStorageService;
	}

	@Transactional
	public BookingDto createBooking(User user, BookingRequest req) {
		Showtime showtime = showtimeRepository.findByIdWithDetails(req.showtimeId()).orElse(null);
		if (showtime == null) {
			throw AppException.notFound("Showtime not found");
		}

		LocalDateTime showDateTime = LocalDateTime.of(showtime.getShowDate(), showtime.getStartTime());
		if (!showDateTime.isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Cannot book past showtimes");
		}

		String hallCode = showtime.getHall().getType().getCode();
		List<Seat> selectedSeats = new ArrayList<>();
		List<String> labels = new ArrayList<>();
		for (Long seatId : req.seatIds()) {
			Seat seat = seatRepository.findById(seatId).orElse(null);
			if (seat == null) {
				throw AppException.notFound("Seat not found");
			}
			if (!seat.getHall().getId().equals(showtime.getHall().getId())) {
				throw AppException.badRequest("Seat " + seat.getSeatLabel() + " does not belong to this hall");
			}
			boolean bookedInDb = bookingSeatRepository.existsByShowtimeIdAndSeatId(showtime.getId(), seat.getId());
			boolean bookedInCsv = fileStorageService.isSeatBookedInCsv(
					showtime.getMovie().getTitle(),
					showtime.getHall().getCinema().getName(),
					showtime.getShowDate().toString(),
					showtime.getStartTime().toString(),
					hallCode,
					seat.getSeatLabel());
			if (bookedInDb || bookedInCsv) {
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

		BookingDto dto = BookingDto.from(saved);
		fileStorageService.saveConfirmedBooking(dto);
		return dto;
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
		Booking b = bookingRepository.findByIdWithDetails(id).orElse(null);
		if (b == null) {
			throw AppException.notFound("Booking not found");
		}
		if (!b.getUser().getId().equals(requester.getId()) && requester.getRole() != Role.ADMIN) {
			throw AppException.forbidden("You cannot view another customer's booking");
		}
		return BookingDto.from(b);
	}

	@Transactional
	public BookingDto cancelBooking(User requester, Long id) {
		Booking b = bookingRepository.findByIdWithDetails(id).orElse(null);
		if (b == null) {
			throw AppException.notFound("Booking not found");
		}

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

		BookingDto dto = BookingDto.from(b);
		fileStorageService.updateCancelledBooking(dto);
		return dto;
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
