package com.cinema.config;

import com.cinema.entity.Cinema;
import com.cinema.entity.Hall;
import com.cinema.entity.HallType;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Role;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.User;
import com.cinema.repository.CinemaRepository;
import com.cinema.repository.HallRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import com.cinema.repository.UserRepository;
import java.time.LocalDate;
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
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	public DataInitializer(
			UserRepository userRepository,
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			ShowtimeRepository showtimeRepository) {
		this.userRepository = userRepository;
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.showtimeRepository = showtimeRepository;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		seedUsers();
		List<Movie> movies = seedMovies();
		List<Hall> halls = seedCinemasAndHalls();
		seedShowtimes(movies, halls);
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

	private List<Movie> seedMovies() {
		if (movieRepository.count() > 0) {
			return movieRepository.findAll();
		}
		List<Movie> list = new ArrayList<>();
		list.add(new Movie(
				"Avengers: Doomsday",
				"Action / Sci-Fi",
				"Earth's mightiest heroes unite across timelines to stop Doctor Doom.",
				150,
				"https://placehold.co/400x600/18181b/E50914?text=Avengers%3A+Doomsday",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(7)));
		list.add(new Movie(
				"Spider-Man",
				"Action / Adventure",
				"Peter Parker protects New York while balancing university life.",
				135,
				"https://placehold.co/400x600/240b36/E50914?text=Spider-Man",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(4)));
		list.add(new Movie(
				"Inside Out 2",
				"Animation / Family",
				"Riley enters high school and meets brand-new emotions at Headquarters.",
				100,
				"https://placehold.co/400x600/1e1b4b/FACC15?text=Inside+Out+2",
				MovieStatus.NOW_SHOWING,
				LocalDate.now().minusDays(14)));
		list.add(new Movie(
				"Dune: Part Three",
				"Sci-Fi / Drama",
				"Paul Atreides faces the fate of his galactic empire across Arrakis.",
				165,
				"https://placehold.co/400x600/271c19/F59E0B?text=Dune%3A+Part+Three",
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
		if (showtimeRepository.count() > 0) {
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
					Movie movie = nowShowing.get((h + t) % nowShowing.size());
					showtimes.add(new Showtime(movie, hall, date, times[t]));
				}
			}
		}
		showtimeRepository.saveAll(showtimes);
	}
}
