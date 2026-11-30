package com.cinema.service;

import com.cinema.dto.CatalogDtos.CinemaDto;
import com.cinema.dto.CatalogDtos.CinemaRequest;
import com.cinema.dto.CatalogDtos.GenerateSeatsRequest;
import com.cinema.dto.CatalogDtos.HallDto;
import com.cinema.dto.CatalogDtos.HallRequest;
import com.cinema.dto.CatalogDtos.MovieDto;
import com.cinema.dto.CatalogDtos.MovieRequest;
import com.cinema.dto.CatalogDtos.SeatDto;
import com.cinema.dto.CatalogDtos.SeatRequest;
import com.cinema.dto.CatalogDtos.SnackDto;
import com.cinema.dto.CatalogDtos.SnackRequest;
import com.cinema.entity.Cinema;
import com.cinema.entity.Hall;
import com.cinema.entity.HallType;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Seat;
import com.cinema.entity.SnackItem;
import com.cinema.entity.User;
import com.cinema.exception.AppException;
import com.cinema.repository.BookingSeatRepository;
import com.cinema.repository.BookingSnackRepository;
import com.cinema.repository.CinemaRepository;
import com.cinema.repository.HallRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import com.cinema.repository.SnackItemRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogService {

	private final MovieRepository movieRepository;
	private final CinemaRepository cinemaRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final SnackItemRepository snackItemRepository;
	private final ShowtimeRepository showtimeRepository;
	private final BookingSeatRepository bookingSeatRepository;
	private final BookingSnackRepository bookingSnackRepository;
	private final AdminLogService adminLogService;

	public CatalogService(
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			SnackItemRepository snackItemRepository,
			ShowtimeRepository showtimeRepository,
			BookingSeatRepository bookingSeatRepository,
			BookingSnackRepository bookingSnackRepository,
			AdminLogService adminLogService) {
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.snackItemRepository = snackItemRepository;
		this.showtimeRepository = showtimeRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.bookingSnackRepository = bookingSnackRepository;
		this.adminLogService = adminLogService;
	}

	// ---------- Movies ----------
	public List<MovieDto> listMovies(String search, MovieStatus status) {
		String query = search == null ? "" : search.trim();
		List<Movie> results;
		if (!query.isEmpty() && status != null) {
			results = movieRepository.findByStatusAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(status, query);
		} else if (!query.isEmpty()) {
			results = movieRepository.findByTitleContainingIgnoreCaseOrderByCreatedAtDesc(query);
		} else if (status != null) {
			results = movieRepository.findByStatusOrderByReleaseDateDesc(status);
		} else {
			results = movieRepository.findAllByOrderByCreatedAtDesc();
		}
		return results.stream().map(MovieDto::from).toList();
	}

	public MovieDto getMovie(Long id) {
		return MovieDto.from(findMovie(id));
	}

	@Transactional
	public MovieDto createMovie(User admin, MovieRequest req) {
		Movie m = new Movie();
		applyMovie(m, req);
		Movie saved = movieRepository.save(m);
		adminLogService.log(admin, "CREATE_MOVIE", "Added movie: " + saved.getTitle());
		return MovieDto.from(saved);
	}

	@Transactional
	public MovieDto updateMovie(User admin, Long id, MovieRequest req) {
		Movie m = findMovie(id);
		applyMovie(m, req);
		Movie saved = movieRepository.save(m);
		adminLogService.log(admin, "UPDATE_MOVIE", "Updated movie: " + saved.getTitle());
		return MovieDto.from(saved);
	}

	@Transactional
	public void deleteMovie(User admin, Long id) {
		Movie m = findMovie(id);
		if (showtimeRepository.existsByMovieId(id)) {
			throw AppException.conflict("Movie has scheduled showtimes. Set status to ARCHIVED instead of deleting.");
		}
		movieRepository.delete(m);
		adminLogService.log(admin, "DELETE_MOVIE", "Deleted movie: " + m.getTitle());
	}

	private void applyMovie(Movie m, MovieRequest req) {
		m.setTitle(req.title().trim());
		m.setDescription(req.description());
		m.setDurationMin(req.durationMin());
		m.setPosterUrl(req.posterUrl());
		m.setStatus(req.status() != null ? req.status() : MovieStatus.NOW_SHOWING);
		m.setReleaseDate(req.releaseDate());
	}

	// ---------- Cinemas ----------
	public List<CinemaDto> listCinemas() {
		return cinemaRepository.findAllByOrderByNameAsc().stream().map(CinemaDto::from).toList();
	}

	public CinemaDto getCinema(Long id) {
		return CinemaDto.from(findCinema(id));
	}

	@Transactional
	public CinemaDto createCinema(User admin, CinemaRequest req) {
		String name = req.name().trim();
		if (cinemaRepository.existsByNameIgnoreCase(name)) {
			throw AppException.conflict("Cinema name already exists");
		}
		Cinema c = new Cinema();
		c.setName(name);
		c.setAddress(req.address().trim());
		Cinema saved = cinemaRepository.save(c);
		adminLogService.log(admin, "CREATE_CINEMA", "Added cinema: " + saved.getName());
		return CinemaDto.from(saved);
	}

	@Transactional
	public CinemaDto updateCinema(User admin, Long id, CinemaRequest req) {
		Cinema c = findCinema(id);
		String name = req.name().trim();
		if (!c.getName().equalsIgnoreCase(name) && cinemaRepository.existsByNameIgnoreCase(name)) {
			throw AppException.conflict("Cinema name already exists");
		}
		c.setName(name);
		c.setAddress(req.address().trim());
		Cinema saved = cinemaRepository.save(c);
		adminLogService.log(admin, "UPDATE_CINEMA", "Updated cinema: " + saved.getName());
		return CinemaDto.from(saved);
	}

	@Transactional
	public void deleteCinema(User admin, Long id) {
		Cinema c = findCinema(id);
		if (hallRepository.existsByCinemaId(id)) {
			throw AppException.conflict("Cannot delete cinema with existing halls");
		}
		cinemaRepository.delete(c);
		adminLogService.log(admin, "DELETE_CINEMA", "Deleted cinema: " + c.getName());
	}

	// ---------- Halls ----------
	public List<HallDto> listHalls(Long cinemaId) {
		List<Hall> halls = cinemaId != null
				? hallRepository.findByCinemaIdOrderByNameAsc(cinemaId)
				: hallRepository.findAllWithCinema();
		return halls.stream().map(HallDto::from).toList();
	}

	public HallDto getHall(Long id) {
		Hall h = hallRepository.findByIdWithCinema(id)
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		return HallDto.from(h);
	}

	@Transactional
	public HallDto createHall(User admin, HallRequest req) {
		Cinema cinema = findCinema(req.cinemaId());
		String name = req.name().trim();
		if (hallRepository.existsByCinemaIdAndNameIgnoreCase(cinema.getId(), name)) {
			throw AppException.conflict("Hall name already exists in this cinema");
		}
		Hall h = new Hall();
		h.setCinema(cinema);
		h.setName(name);
		h.setType(req.type());
		h.setTicketPrice(req.ticketPrice());
		h.setIsVip(Boolean.TRUE.equals(req.isVip()) || req.type() == HallType.VIP);
		Hall saved = hallRepository.save(h);
		adminLogService.log(admin, "CREATE_HALL", "Added " + saved.getName() + " at " + cinema.getName());
		return HallDto.from(saved);
	}

	@Transactional
	public HallDto updateHall(User admin, Long id, HallRequest req) {
		Hall h = hallRepository.findByIdWithCinema(id)
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		Cinema cinema = findCinema(req.cinemaId());
		String name = req.name().trim();
		boolean renamedOrMoved = !h.getCinema().getId().equals(cinema.getId()) || !h.getName().equalsIgnoreCase(name);
		if (renamedOrMoved && hallRepository.existsByCinemaIdAndNameIgnoreCase(cinema.getId(), name)) {
			throw AppException.conflict("Hall name already exists in this cinema");
		}
		h.setCinema(cinema);
		h.setName(name);
		h.setType(req.type());
		h.setTicketPrice(req.ticketPrice());
		h.setIsVip(Boolean.TRUE.equals(req.isVip()) || req.type() == HallType.VIP);
		Hall saved = hallRepository.save(h);
		adminLogService.log(admin, "UPDATE_HALL", "Updated hall " + saved.getName() + " (" + saved.getTicketPrice() + ")");
		return HallDto.from(saved);
	}

	@Transactional
	public void deleteHall(User admin, Long id) {
		Hall h = hallRepository.findByIdWithCinema(id)
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		if (showtimeRepository.existsByHallId(id) || seatRepository.existsByHallId(id)) {
			throw AppException.conflict("Cannot delete hall with existing seats or showtimes");
		}
		hallRepository.delete(h);
		adminLogService.log(admin, "DELETE_HALL", "Deleted hall: " + h.getName());
	}

	// ---------- Seats ----------
	public List<SeatDto> listSeatsByHall(Long hallId) {
		if (!hallRepository.existsById(hallId)) {
			throw AppException.notFound("Hall not found");
		}
		return seatRepository.findByHallIdOrderByRowLabelAscSeatNumberAsc(hallId).stream()
				.map(SeatDto::from)
				.toList();
	}

	@Transactional
	public SeatDto createSeat(User admin, SeatRequest req) {
		Hall hall = hallRepository.findById(req.hallId())
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		String row = req.rowLabel().trim().toUpperCase();
		String label = (req.seatLabel() != null && !req.seatLabel().isBlank())
				? req.seatLabel().trim().toUpperCase()
				: row + req.seatNumber();

		if (seatRepository.existsByHallIdAndSeatLabelIgnoreCase(hall.getId(), label)
				|| seatRepository.existsByHallIdAndRowLabelIgnoreCaseAndSeatNumber(hall.getId(), row, req.seatNumber())) {
			throw AppException.conflict("Seat label or position already exists in this hall");
		}

		Seat seat = new Seat();
		seat.setHall(hall);
		seat.setRowLabel(row);
		seat.setSeatNumber(req.seatNumber());
		seat.setSeatLabel(label);
		Seat saved = seatRepository.save(seat);
		adminLogService.log(admin, "CREATE_SEAT", "Added seat " + saved.getSeatLabel() + " to " + hall.getName());
		return SeatDto.from(saved);
	}

	@Transactional
	public List<SeatDto> generateSeats(User admin, GenerateSeatsRequest req) {
		Hall hall = hallRepository.findById(req.hallId())
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		boolean vipMode = Boolean.TRUE.equals(req.vipNaming()) || Boolean.TRUE.equals(hall.getIsVip());
		List<Seat> toSave = new ArrayList<>();
		int counter = 1;
		for (int r = 0; r < req.rows(); r++) {
			String rowLabel = vipMode ? "V" : String.valueOf((char) ('A' + r));
			for (int c = 1; c <= req.seatsPerRow(); c++) {
				int num = vipMode ? counter++ : c;
				String label = rowLabel + num;
				if (!seatRepository.existsByHallIdAndSeatLabelIgnoreCase(hall.getId(), label)
						&& !seatRepository.existsByHallIdAndRowLabelIgnoreCaseAndSeatNumber(hall.getId(), rowLabel, num)) {
					Seat s = new Seat();
					s.setHall(hall);
					s.setRowLabel(rowLabel);
					s.setSeatNumber(num);
					s.setSeatLabel(label);
					toSave.add(s);
				}
			}
		}
		List<Seat> saved = seatRepository.saveAll(toSave);
		adminLogService.log(admin, "GENERATE_SEATS",
				"Generated " + saved.size() + " seats in " + hall.getName());
		return seatRepository.findByHallIdOrderByRowLabelAscSeatNumberAsc(hall.getId()).stream()
				.map(SeatDto::from)
				.toList();
	}

	@Transactional
	public SeatDto updateSeat(User admin, Long id, SeatRequest req) {
		Seat seat = seatRepository.findByIdWithHall(id)
				.orElseThrow(() -> AppException.notFound("Seat not found"));
		Hall hall = hallRepository.findById(req.hallId())
				.orElseThrow(() -> AppException.notFound("Hall not found"));
		String row = req.rowLabel().trim().toUpperCase();
		String label = (req.seatLabel() != null && !req.seatLabel().isBlank())
				? req.seatLabel().trim().toUpperCase()
				: row + req.seatNumber();

		if (!seat.getSeatLabel().equalsIgnoreCase(label)
				&& seatRepository.existsByHallIdAndSeatLabelIgnoreCase(hall.getId(), label)) {
			throw AppException.conflict("Duplicate seat label in this hall");
		}
		seat.setHall(hall);
		seat.setRowLabel(row);
		seat.setSeatNumber(req.seatNumber());
		seat.setSeatLabel(label);
		Seat saved = seatRepository.save(seat);
		adminLogService.log(admin, "UPDATE_SEAT", "Updated seat " + saved.getSeatLabel());
		return SeatDto.from(saved);
	}

	@Transactional
	public void deleteSeat(User admin, Long id) {
		Seat seat = seatRepository.findByIdWithHall(id)
				.orElseThrow(() -> AppException.notFound("Seat not found"));
		if (bookingSeatRepository.existsBySeatId(id)) {
			throw AppException.conflict("Cannot delete seat referenced by booking history");
		}
		seatRepository.delete(seat);
		adminLogService.log(admin, "DELETE_SEAT", "Deleted seat " + seat.getSeatLabel());
	}

	// ---------- Snacks ----------
	public List<SnackDto> listActiveSnacks() {
		return snackItemRepository.findByActiveTrueOrderByCategoryAscNameAsc().stream()
				.map(SnackDto::from)
				.toList();
	}

	public List<SnackDto> listAllSnacks() {
		return snackItemRepository.findAllByOrderByCategoryAscNameAsc().stream()
				.map(SnackDto::from)
				.toList();
	}

	public SnackDto getSnack(Long id) {
		return SnackDto.from(findSnack(id));
	}

	@Transactional
	public SnackDto createSnack(User admin, SnackRequest req) {
		SnackItem item = new SnackItem();
		applySnack(item, req);
		SnackItem saved = snackItemRepository.save(item);
		adminLogService.log(admin, "CREATE_SNACK", "Added snack: " + saved.getName());
		return SnackDto.from(saved);
	}

	@Transactional
	public SnackDto updateSnack(User admin, Long id, SnackRequest req) {
		SnackItem item = findSnack(id);
		applySnack(item, req);
		SnackItem saved = snackItemRepository.save(item);
		adminLogService.log(admin, "UPDATE_SNACK", "Updated snack: " + saved.getName());
		return SnackDto.from(saved);
	}

	@Transactional
	public void deleteSnack(User admin, Long id) {
		SnackItem item = findSnack(id);
		if (bookingSnackRepository.existsBySnackItemId(id)) {
			throw AppException.conflict("Snack item has historical orders. Mark it inactive instead.");
		}
		snackItemRepository.delete(item);
		adminLogService.log(admin, "DELETE_SNACK", "Deleted snack: " + item.getName());
	}

	private void applySnack(SnackItem item, SnackRequest req) {
		item.setName(req.name().trim());
		item.setCategory(req.category());
		item.setSize(req.size().trim());
		item.setPrice(req.price());
		item.setActive(req.active() == null || req.active());
	}

	public Movie findMovie(Long id) {
		return movieRepository.findById(id)
				.orElseThrow(() -> AppException.notFound("Movie not found"));
	}

	public Cinema findCinema(Long id) {
		return cinemaRepository.findById(id)
				.orElseThrow(() -> AppException.notFound("Cinema not found"));
	}

	public SnackItem findSnack(Long id) {
		return snackItemRepository.findById(id)
				.orElseThrow(() -> AppException.notFound("Snack item not found"));
	}
}
