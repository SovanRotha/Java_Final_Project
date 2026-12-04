package com.cinema.booking.config;

import com.cinema.booking.dto.CinemaDtos.BookingDto;
import com.cinema.booking.entity.Booking;
import com.cinema.booking.entity.Cinema;
import com.cinema.booking.entity.Hall;
import com.cinema.booking.entity.HallType;
import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.MovieStatus;
import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.Seat;
import com.cinema.booking.entity.Showtime;
import com.cinema.booking.entity.User;
import com.cinema.booking.repository.BookingRepository;
import com.cinema.booking.repository.CinemaRepository;
import com.cinema.booking.repository.HallRepository;
import com.cinema.booking.repository.MovieRepository;
import com.cinema.booking.repository.SeatRepository;
import com.cinema.booking.repository.ShowtimeRepository;
import com.cinema.booking.repository.UserRepository;
import com.cinema.booking.service.FileStorageService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds sample users, movies, cinemas, halls, seats, and showtimes when the database is empty.
 */
@Component
public class DataInitializer implements ApplicationRunner {

	private final UserRepository userRepository;
	private final MovieRepository movieRepository;
	private final CinemaRepository cinemaRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final ShowtimeRepository showtimeRepository;
	private final BookingRepository bookingRepository;
	private final FileStorageService fileStorageService;
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	public DataInitializer(
			UserRepository userRepository,
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			ShowtimeRepository showtimeRepository,
			BookingRepository bookingRepository,
			FileStorageService fileStorageService) {
		this.userRepository = userRepository;
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.showtimeRepository = showtimeRepository;
		this.bookingRepository = bookingRepository;
		this.fileStorageService = fileStorageService;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		// 1. Load saved CSV files (users.csv, movies.csv, bookings.csv) into arrays on startup
		fileStorageService.loadAllCsvIntoArrays();

		// 2. Seed/restore users and sync customer accounts to data/users.csv without duplicates
		seedUsers();
		syncUsersWithCsv();

		// 3. Seed/restore movies and sync movie catalog to data/movies.csv without duplicates
		List<Movie> movies = seedMovies();
		fileStorageService.saveAllMovies(movieRepository.findAllByOrderByIdDesc());

		// 4. Seed cinemas, halls, seats, and showtimes
		List<Hall> halls = seedCinemasAndHalls();
		seedShowtimes(movies, halls);

		// 5. Sync existing bookings to data/bookings.csv and receipts/BKxxxx.txt without duplicates
		syncBookingsWithCsv();
	}

	private void seedUsers() {
		if (userRepository.findByEmailIgnoreCase("admin@cinema.com").isEmpty()) {
			userRepository.save(new User(
					"System Admin", "admin@cinema.com", passwordEncoder.encode("Admin123!"), Role.ADMIN));
		}
		if (userRepository.findByEmailIgnoreCase("customer@cinema.com").isEmpty()) {
			userRepository.save(new User(
					"Demo Customer", "customer@cinema.com", passwordEncoder.encode("Customer123!"), Role.USER));
		}
	}

	private void syncUsersWithCsv() {
		// Restore any customers saved in data/users.csv if missing from database
		for (User loaded : fileStorageService.getLoadedCustomerEntities()) {
			if (userRepository.findByEmailIgnoreCase(loaded.getEmail()).isEmpty()) {
				userRepository.save(loaded);
			}
		}
		// Save all registered customer accounts into data/users.csv without duplicates
		List<User> customers = userRepository.findByRoleOrderByCreatedAtDesc(Role.USER);
		for (int i = customers.size() - 1; i >= 0; i--) {
			fileStorageService.saveCustomer(customers.get(i));
		}
	}

	private void syncBookingsWithCsv() {
		List<Booking> allBookings = bookingRepository.findAllWithDetails();
		for (int i = allBookings.size() - 1; i >= 0; i--) {
			BookingDto dto = BookingDto.from(allBookings.get(i));
			fileStorageService.saveConfirmedBooking(dto);
		}
	}

	private List<Movie> seedMovies() {
		if (movieRepository.count() > 0) {
			return movieRepository.findAll();
		}
		// If database is empty but data/movies.csv already has saved movies, load from CSV arrays
		if (fileStorageService.getMovieCount() > 0) {
			return movieRepository.saveAll(fileStorageService.getLoadedMovieEntities());
		}
		List<Movie> list = new ArrayList<>();
		list.add(new Movie(
				"Avengers: Doomsday",
				"Action / Sci-Fi",
				"Earth's mightiest heroes unite across timelines to stop Doctor Doom.",
				150,
				"https://image.tmdb.org/t/p/w780/1zqWkLwC1zLBBBtIWzmkmWeMWnT.jpg",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(7)));
		list.add(new Movie(
				"Spider-Man",
				"Action / Adventure",
				"Peter Parker protects New York while balancing university life.",
				135,
				"https://image.tmdb.org/t/p/w780/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(4)));
		list.add(new Movie(
				"Inside Out 2",
				"Animation / Family",
				"Riley enters high school and meets brand-new emotions at Headquarters.",
				100,
				"https://image.tmdb.org/t/p/w780/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(14)));
		list.add(new Movie(
				"Dune: Part Three",
				"Sci-Fi / Drama",
				"Paul Atreides faces the fate of his galactic empire across Arrakis.",
				165,
				"https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
				MovieStatus.UPCOMING,
				LocalDate.now().plusDays(14)));
		return movieRepository.saveAll(list);
	}

	private List<Hall> seedCinemasAndHalls() {
		if (cinemaRepository.count() > 0) {
			return hallRepository.findAll();
		}
		List<Cinema> cinemas = cinemaRepository.saveAll(List.of(
				new Cinema("Aeon Mall 1", "Sothearos Blvd, Chamkarmon, Phnom Penh"),
				new Cinema("Aeon Mall 2", "Sen Sok, Phnom Penh"),
				new Cinema("Chip Mong Mega Mall", "Street 271, Phnom Penh")));

		List<Hall> allHalls = new ArrayList<>();
		for (Cinema cinema : cinemas) {
			Hall h1 = hallRepository.save(new Hall(cinema, "Hall 1", HallType.TWO_D, HallType.TWO_D.getDefaultPrice()));
			createSeatsForHall(h1);
			allHalls.add(h1);

			Hall h2 = hallRepository.save(new Hall(cinema, "Hall 2", HallType.THREE_D, HallType.THREE_D.getDefaultPrice()));
			createSeatsForHall(h2);
			allHalls.add(h2);

			Hall h3 = hallRepository.save(new Hall(cinema, "Hall 3", HallType.VIP, HallType.VIP.getDefaultPrice()));
			createSeatsForHall(h3);
			allHalls.add(h3);
		}
		return allHalls;
	}

	private void createSeatsForHall(Hall hall) {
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

	private void seedShowtimes(List<Movie> movies, List<Hall> halls) {
		if (hasUpcomingShowtimes()) {
			return;
		}
		List<Movie> nowShowing = new ArrayList<>();
		for (Movie m : movies) {
			if (m.getStatus() == MovieStatus.NOW_SHOWING) {
				nowShowing.add(m);
			}
		}
		if (nowShowing.isEmpty() || halls.isEmpty()) {
			return;
		}

		LocalDate[] dates = {LocalDate.now().plusDays(1), LocalDate.now().plusDays(2)};
		LocalTime[] times = {LocalTime.of(10, 0), LocalTime.of(13, 0), LocalTime.of(16, 0), LocalTime.of(19, 0)};

		List<Showtime> showtimes = new ArrayList<>();
		for (int h = 0; h < halls.size(); h++) {
			Hall hall = halls.get(h);
			for (LocalDate date : dates) {
				for (int t = 0; t < times.length; t++) {
					if (!showtimeRepository.existsByHallIdAndShowDateAndStartTime(
							hall.getId(), date, times[t])) {
						Movie movie = nowShowing.get((h + t) % nowShowing.size());
						showtimes.add(new Showtime(movie, hall, date, times[t]));
					}
				}
			}
		}
		if (!showtimes.isEmpty()) {
			showtimeRepository.saveAll(showtimes);
		}
	}

	private boolean hasUpcomingShowtimes() {
		LocalDateTime now = LocalDateTime.now();
		for (Showtime showtime : showtimeRepository.findAll()) {
			if (LocalDateTime.of(showtime.getShowDate(), showtime.getStartTime()).isAfter(now)) {
				return true;
			}
		}
		return false;
	}
}
