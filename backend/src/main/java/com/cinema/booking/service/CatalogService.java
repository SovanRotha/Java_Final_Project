package com.cinema.booking.service;

import com.cinema.booking.dto.CinemaDtos.CinemaDto;
import com.cinema.booking.dto.CinemaDtos.CinemaRequest;
import com.cinema.booking.dto.CinemaDtos.HallDto;
import com.cinema.booking.dto.CinemaDtos.HallRequest;
import com.cinema.booking.dto.CinemaDtos.MovieDto;
import com.cinema.booking.dto.CinemaDtos.MovieRequest;
import com.cinema.booking.entity.Cinema;
import com.cinema.booking.entity.Hall;
import com.cinema.booking.entity.HallType;
import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.MovieStatus;
import com.cinema.booking.entity.Seat;
import com.cinema.booking.exception.AppException;
import com.cinema.booking.repository.CinemaRepository;
import com.cinema.booking.repository.HallRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages movies, cinema branches, halls, and automatic seat generation.
 */
@Service
@Transactional(readOnly = true)
public class CatalogService {

	private final MovieRepository movieRepository;
	private final CinemaRepository cinemaRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final ShowtimeRepository showtimeRepository;
	private final FileStorageService fileStorageService;

	public CatalogService(
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			ShowtimeRepository showtimeRepository,
			FileStorageService fileStorageService) {
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.showtimeRepository = showtimeRepository;
		this.fileStorageService = fileStorageService;
	}

	// ----- Movies -----
	public List<MovieDto> listMovies(String search, MovieStatus status) {
		List<Movie> all;
		if (search != null && !search.isBlank()) {
			all = movieRepository.findByTitleContainingIgnoreCaseOrderByIdDesc(search.trim());
		} else if (status != null) {
			all = movieRepository.findByStatusOrderByIdDesc(status);
		} else {
			all = movieRepository.findAllByOrderByIdDesc();
		}

		List<MovieDto> list = new ArrayList<>();
		for (Movie m : all) {
			if (status != null && m.getStatus() != status) {
				continue;
			}
			list.add(MovieDto.from(m));
		}
		return list;
	}

	public MovieDto getMovie(Long id) {
		Movie m = movieRepository.findById(id).orElse(null);
		if (m == null) {
			throw AppException.notFound("Movie not found");
		}
		return MovieDto.from(m);
	}

	@Transactional
	public MovieDto createMovie(MovieRequest req) {
		Movie m = new Movie();
		copyMovieFields(m, req);
		Movie saved = movieRepository.save(m);
		fileStorageService.saveAllMovies(movieRepository.findAllByOrderByIdDesc());
		return MovieDto.from(saved);
	}

	@Transactional
	public MovieDto updateMovie(Long id, MovieRequest req) {
		Movie m = movieRepository.findById(id).orElse(null);
		if (m == null) {
			throw AppException.notFound("Movie not found");
		}
		copyMovieFields(m, req);
		Movie saved = movieRepository.save(m);
		fileStorageService.saveAllMovies(movieRepository.findAllByOrderByIdDesc());
		return MovieDto.from(saved);
	}

	@Transactional
	public void deleteMovie(Long id) {
		if (!movieRepository.existsById(id)) {
			throw AppException.notFound("Movie not found");
		}
		if (showtimeRepository.existsByMovieId(id)) {
			throw AppException.conflict("Cannot delete a movie that has showtimes");
		}
		movieRepository.deleteById(id);
		fileStorageService.saveAllMovies(movieRepository.findAllByOrderByIdDesc());
	}

	private void copyMovieFields(Movie m, MovieRequest req) {
		m.setTitle(req.title().trim());
		m.setGenre(req.genre().trim());
		m.setDescription(req.description());
		m.setDurationMin(req.durationMin());
		m.setPosterUrl(req.posterUrl());
		m.setStatus(req.status() != null ? req.status() : MovieStatus.NOW_SHOWING);
		m.setReleaseDate(req.releaseDate());
	}

	// ----- Cinemas & Halls -----
	public List<CinemaDto> listCinemas() {
		List<CinemaDto> list = new ArrayList<>();
		for (Cinema c : cinemaRepository.findAllByOrderByNameAsc()) {
			list.add(CinemaDto.from(c));
		}
		return list;
	}

	@Transactional
	public CinemaDto createCinema(CinemaRequest req) {
		String name = req.name().trim();
		if (cinemaRepository.existsByNameIgnoreCase(name)) {
			throw AppException.conflict("Cinema name already exists");
		}
		Cinema saved = cinemaRepository.save(new Cinema(name, req.address().trim()));
		return CinemaDto.from(saved);
	}

	@Transactional
	public void deleteCinema(Long id) {
		if (!cinemaRepository.existsById(id)) {
			throw AppException.notFound("Cinema not found");
		}
		if (hallRepository.existsByCinemaId(id)) {
			throw AppException.conflict("Delete all halls in this cinema first");
		}
		cinemaRepository.deleteById(id);
	}

	public List<HallDto> listHalls(Long cinemaId) {
		List<Hall> halls = cinemaId != null
				? hallRepository.findByCinemaIdOrderByNameAsc(cinemaId)
				: hallRepository.findAllWithCinema();
		List<HallDto> list = new ArrayList<>();
		for (Hall h : halls) {
			list.add(HallDto.from(h));
		}
		return list;
	}

	@Transactional
	public HallDto createHall(HallRequest req) {
		Cinema cinema = cinemaRepository.findById(req.cinemaId()).orElse(null);
		if (cinema == null) {
			throw AppException.notFound("Cinema not found");
		}
		String name = req.name().trim();
		if (hallRepository.existsByCinemaIdAndNameIgnoreCase(cinema.getId(), name)) {
			throw AppException.conflict("Hall name already exists in this cinema");
		}

		double price = (req.ticketPrice() != null && req.ticketPrice() > 0)
				? req.ticketPrice()
				: req.type().getDefaultPrice();

		Hall hall = hallRepository.save(new Hall(cinema, name, req.type(), price));
		generateSeatsForHall(hall);
		return HallDto.from(hall);
	}

	@Transactional
	public void deleteHall(Long id) {
		if (!hallRepository.existsById(id)) {
			throw AppException.notFound("Hall not found");
		}
		if (showtimeRepository.existsByHallId(id)) {
			throw AppException.conflict("Cannot delete a hall that has showtimes");
		}
		List<Seat> seats = seatRepository.findByHallIdOrderByIdAsc(id);
		seatRepository.deleteAll(seats);
		hallRepository.deleteById(id);
	}

	private void generateSeatsForHall(Hall hall) {
		List<Seat> seats = new ArrayList<>();
		if (hall.getType() == HallType.VIP) {
			for (int i = 1; i <= 8; i++) {
				seats.add(new Seat(hall, "V" + i));
			}
		} else {
			String[] rows = {"A", "B", "C", "D"};
			for (String row : rows) {
				for (int col = 1; col <= 6; col++) {
					seats.add(new Seat(hall, row + col));
				}
			}
		}
		seatRepository.saveAll(seats);
	}
}
