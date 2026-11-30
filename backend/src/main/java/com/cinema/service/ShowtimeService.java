package com.cinema.service;

import com.cinema.dto.CatalogDtos.ShowtimeDto;
import com.cinema.dto.CatalogDtos.ShowtimeRequest;
import com.cinema.dto.CatalogDtos.ShowtimeSeatDto;
import com.cinema.entity.Hall;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.User;
import com.cinema.exception.AppException;
import com.cinema.repository.BookingRepository;
import com.cinema.repository.BookingSeatRepository;
import com.cinema.repository.HallRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ShowtimeService {

	private final ShowtimeRepository showtimeRepository;
	private final MovieRepository movieRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final BookingSeatRepository bookingSeatRepository;
	private final BookingRepository bookingRepository;
	private final AdminLogService adminLogService;

	public ShowtimeService(
			ShowtimeRepository showtimeRepository,
			MovieRepository movieRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			BookingSeatRepository bookingSeatRepository,
			BookingRepository bookingRepository,
			AdminLogService adminLogService) {
		this.showtimeRepository = showtimeRepository;
		this.movieRepository = movieRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.bookingRepository = bookingRepository;
		this.adminLogService = adminLogService;
	}

	public List<ShowtimeDto> listAll(Long cinemaId, LocalDate showDate) {
		return showtimeRepository.findAllWithDetails().stream()
				.filter(s -> cinemaId == null || s.getHall().getCinema().getId().equals(cinemaId))
				.filter(s -> showDate == null || s.getShowDate().equals(showDate))
				.map(ShowtimeDto::from)
				.toList();
	}

	public ShowtimeDto getById(Long id) {
		Showtime st = showtimeRepository.findByIdWithDetails(id)
				.orElseThrow(() -> AppException.notFound("Showtime not found"));
		return ShowtimeDto.from(st);
	}

	public List<ShowtimeDto> listByMovie(Long movieId) {
		if (!movieRepository.existsById(movieId)) {
			throw AppException.notFound("Movie not found");
		}
		return showtimeRepository.findByMovieIdWithDetails(movieId).stream()
				.map(ShowtimeDto::from)
				.toList();
	}

	public List<ShowtimeSeatDto> getShowtimeSeats(Long showtimeId) {
		Showtime st = showtimeRepository.findByIdWithDetails(showtimeId)
				.orElseThrow(() -> AppException.notFound("Showtime not found"));
		List<Seat> hallSeats = seatRepository.findByHallIdOrderByRowLabelAscSeatNumberAsc(st.getHall().getId());
		Set<Long> bookedIds = new HashSet<>(bookingSeatRepository.findActiveSeatIdsByShowtimeId(showtimeId));

		return hallSeats.stream()
				.map(seat -> new ShowtimeSeatDto(
						seat.getId(),
						seat.getSeatLabel(),
						seat.getRowLabel(),
						seat.getSeatNumber(),
						!bookedIds.contains(seat.getId())))
				.toList();
	}

	@Transactional
	public ShowtimeDto createShowtime(User admin, ShowtimeRequest req) {
		Movie movie = movieRepository.findById(req.movieId())
				.orElseThrow(() -> AppException.notFound("Movie not found"));
		if (movie.getStatus() == MovieStatus.ARCHIVED) {
			throw AppException.badRequest("Cannot schedule showtimes for an archived movie");
		}
		Hall hall = hallRepository.findByIdWithCinema(req.hallId())
				.orElseThrow(() -> AppException.notFound("Hall not found"));

		validateNoOverlap(null, hall.getId(), movie.getDurationMin(), req);

		Showtime st = new Showtime();
		st.setMovie(movie);
		st.setHall(hall);
		st.setShowDate(req.showDate());
		st.setStartTime(req.startTime());
		Showtime saved = showtimeRepository.save(st);

		adminLogService.log(admin, "CREATE_SHOWTIME",
				"Scheduled " + movie.getTitle() + " in " + hall.getCinema().getName() + " - " + hall.getName()
						+ " on " + req.showDate() + " at " + req.startTime());
		return ShowtimeDto.from(saved);
	}

	@Transactional
	public ShowtimeDto updateShowtime(User admin, Long id, ShowtimeRequest req) {
		Showtime st = showtimeRepository.findByIdWithDetails(id)
				.orElseThrow(() -> AppException.notFound("Showtime not found"));
		Movie movie = movieRepository.findById(req.movieId())
				.orElseThrow(() -> AppException.notFound("Movie not found"));
		Hall hall = hallRepository.findByIdWithCinema(req.hallId())
				.orElseThrow(() -> AppException.notFound("Hall not found"));

		validateNoOverlap(id, hall.getId(), movie.getDurationMin(), req);

		st.setMovie(movie);
		st.setHall(hall);
		st.setShowDate(req.showDate());
		st.setStartTime(req.startTime());
		Showtime saved = showtimeRepository.save(st);
		adminLogService.log(admin, "UPDATE_SHOWTIME", "Updated showtime #" + saved.getId());
		return ShowtimeDto.from(saved);
	}

	@Transactional
	public void deleteShowtime(User admin, Long id) {
		Showtime st = showtimeRepository.findByIdWithDetails(id)
				.orElseThrow(() -> AppException.notFound("Showtime not found"));
		if (bookingRepository.existsByShowtimeId(id)) {
			throw AppException.conflict("Cannot delete showtime with existing bookings");
		}
		showtimeRepository.delete(st);
		adminLogService.log(admin, "DELETE_SHOWTIME", "Deleted showtime #" + id);
	}

	private void validateNoOverlap(Long excludeId, Long hallId, int durationMin, ShowtimeRequest req) {
		LocalDateTime newStart = LocalDateTime.of(req.showDate(), req.startTime());
		LocalDateTime newEnd = newStart.plusMinutes(durationMin);

		List<Showtime> candidates = new ArrayList<>();
		candidates.addAll(showtimeRepository.findByHallIdAndShowDateWithMovie(hallId, req.showDate().minusDays(1)));
		candidates.addAll(showtimeRepository.findByHallIdAndShowDateWithMovie(hallId, req.showDate()));
		candidates.addAll(showtimeRepository.findByHallIdAndShowDateWithMovie(hallId, req.showDate().plusDays(1)));

		for (Showtime existing : candidates) {
			if (excludeId != null && existing.getId().equals(excludeId)) {
				continue;
			}
			LocalDateTime existingStart = LocalDateTime.of(existing.getShowDate(), existing.getStartTime());
			LocalDateTime existingEnd = existingStart.plusMinutes(existing.getMovie().getDurationMin());
			if (newStart.isBefore(existingEnd) && existingStart.isBefore(newEnd)) {
				throw AppException.conflict(
						"Showtime overlaps with \"" + existing.getMovie().getTitle() + "\" at " + existing.getStartTime());
			}
		}
	}
}
