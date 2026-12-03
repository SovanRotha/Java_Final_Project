package com.cinema.booking.service;

import com.cinema.booking.dto.CinemaDtos.SeatStatusDto;
import com.cinema.booking.dto.CinemaDtos.ShowtimeDto;
import com.cinema.booking.dto.CinemaDtos.ShowtimeRequest;
import com.cinema.booking.entity.Hall;
import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.Seat;
import com.cinema.booking.entity.Showtime;
import com.cinema.booking.exception.AppException;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.BookingSeatRepository;
import com.cinema.booking.repository.HallRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages movie showtimes and checks which seats are available.
 */
@Service
@Transactional(readOnly = true)
public class ShowtimeService {

	private final ShowtimeRepository showtimeRepository;
	private final MovieRepository movieRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final BookingSeatRepository bookingSeatRepository;
	private final BookingRepository bookingRepository;
	private final FileStorageService fileStorageService;

	public ShowtimeService(
			ShowtimeRepository showtimeRepository,
			MovieRepository movieRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			BookingSeatRepository bookingSeatRepository,
			BookingRepository bookingRepository,
			FileStorageService fileStorageService) {
		this.showtimeRepository = showtimeRepository;
		this.movieRepository = movieRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.bookingRepository = bookingRepository;
		this.fileStorageService = fileStorageService;
	}

	public List<ShowtimeDto> listAll() {
		List<ShowtimeDto> list = new ArrayList<>();
		for (Showtime s : showtimeRepository.findAllWithDetails()) {
			list.add(ShowtimeDto.from(s));
		}
		return list;
	}

	public List<ShowtimeDto> listByMovie(Long movieId) {
		List<ShowtimeDto> list = new ArrayList<>();
		for (Showtime s : showtimeRepository.findByMovieIdWithDetails(movieId)) {
			list.add(ShowtimeDto.from(s));
		}
		return list;
	}

	public ShowtimeDto getById(Long id) {
		Showtime s = showtimeRepository.findByIdWithDetails(id).orElse(null);
		if (s == null) {
			throw AppException.notFound("Showtime not found");
		}
		return ShowtimeDto.from(s);
	}

	public List<SeatStatusDto> getSeats(Long showtimeId) {
		Showtime showtime = showtimeRepository.findByIdWithDetails(showtimeId).orElse(null);
		if (showtime == null) {
			throw AppException.notFound("Showtime not found");
		}

		List<Seat> hallSeats = seatRepository.findByHallIdOrderByIdAsc(showtime.getHall().getId());
		List<Long> bookedSeatIds = bookingSeatRepository.findBookedSeatIdsByShowtimeId(showtimeId);
		String hallCode = showtime.getHall().getType().getCode();

		List<SeatStatusDto> result = new ArrayList<>();
		for (Seat seat : hallSeats) {
			boolean bookedInDb = bookedSeatIds.contains(seat.getId());
			boolean bookedInCsv = fileStorageService.isSeatBookedInCsv(
					showtime.getMovie().getTitle(),
					showtime.getHall().getCinema().getName(),
					showtime.getShowDate().toString(),
					showtime.getStartTime().toString(),
					hallCode,
					seat.getSeatLabel());
			boolean available = !bookedInDb && !bookedInCsv;
			result.add(new SeatStatusDto(seat.getId(), seat.getSeatLabel(), available));
		}
		return result;
	}

	@Transactional
	public ShowtimeDto createShowtime(ShowtimeRequest req) {
		if (!LocalDateTime.of(req.showDate(), req.startTime()).isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Showtime must be scheduled in the future");
		}
		Movie movie = movieRepository.findById(req.movieId()).orElse(null);
		if (movie == null) {
			throw AppException.notFound("Movie not found");
		}
		Hall hall = hallRepository.findByIdWithCinema(req.hallId()).orElse(null);
		if (hall == null) {
			throw AppException.notFound("Hall not found");
		}

		if (showtimeRepository.existsByHallIdAndShowDateAndStartTime(hall.getId(), req.showDate(), req.startTime())) {
			throw AppException.conflict("This hall already has a showtime at that date and time");
		}
		Showtime saved = showtimeRepository.save(new Showtime(movie, hall, req.showDate(), req.startTime()));
		return ShowtimeDto.from(saved);
	}

	@Transactional
	public ShowtimeDto updateShowtime(Long id, ShowtimeRequest req) {
		if (!LocalDateTime.of(req.showDate(), req.startTime()).isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Showtime must be scheduled in the future");
		}
		Showtime s = showtimeRepository.findByIdWithDetails(id).orElse(null);
		if (s == null) {
			throw AppException.notFound("Showtime not found");
		}
		Movie movie = movieRepository.findById(req.movieId()).orElse(null);
		if (movie == null) {
			throw AppException.notFound("Movie not found");
		}
		Hall hall = hallRepository.findByIdWithCinema(req.hallId()).orElse(null);
		if (hall == null) {
			throw AppException.notFound("Hall not found");
		}

		boolean slotChanged = !s.getHall().getId().equals(hall.getId())
				|| !s.getShowDate().equals(req.showDate())
				|| !s.getStartTime().equals(req.startTime());
		if (slotChanged && showtimeRepository.existsByHallIdAndShowDateAndStartTime(hall.getId(), req.showDate(), req.startTime())) {
			throw AppException.conflict("This hall already has a showtime at that date and time");
		}

		s.setMovie(movie);
		s.setHall(hall);
		s.setShowDate(req.showDate());
		s.setStartTime(req.startTime());
		return ShowtimeDto.from(showtimeRepository.save(s));
	}

	@Transactional
	public void deleteShowtime(Long id) {
		if (!showtimeRepository.existsById(id)) {
			throw AppException.notFound("Showtime not found");
		}
		if (bookingRepository.existsByShowtimeId(id)) {
			throw AppException.conflict("Cannot delete a showtime that already has bookings");
		}
		showtimeRepository.deleteById(id);
	}
}
