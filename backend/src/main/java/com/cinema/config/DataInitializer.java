package com.cinema.config;

import com.cinema.entity.Cinema;
import com.cinema.entity.Hall;
import com.cinema.entity.HallType;
import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.Role;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.SnackCategory;
import com.cinema.entity.SnackItem;
import com.cinema.entity.User;
import com.cinema.entity.UserStatus;
import com.cinema.repository.CinemaRepository;
import com.cinema.repository.HallRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import com.cinema.repository.SnackItemRepository;
import com.cinema.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds initial admin/customer accounts, movies, cinemas, halls, seats, showtimes, and snacks when empty.
 */
@Component
@Order(2)
public class DataInitializer implements ApplicationRunner {

	private final UserRepository userRepository;
	private final MovieRepository movieRepository;
	private final CinemaRepository cinemaRepository;
	private final HallRepository hallRepository;
	private final SeatRepository seatRepository;
	private final ShowtimeRepository showtimeRepository;
	private final SnackItemRepository snackItemRepository;
	private final BCryptPasswordEncoder passwordEncoder;

	public DataInitializer(
			UserRepository userRepository,
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			SeatRepository seatRepository,
			ShowtimeRepository showtimeRepository,
			SnackItemRepository snackItemRepository,
			BCryptPasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.seatRepository = seatRepository;
		this.showtimeRepository = showtimeRepository;
		this.snackItemRepository = snackItemRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		seedUsers();
		List<Movie> movies = seedMovies();
		List<Hall> halls = seedCinemasHallsAndSeats();
		seedShowtimes(movies, halls);
		seedSnacks();
	}

	private void seedUsers() {
		if (userRepository.findByEmailIgnoreCase("admin@cinema.com").isEmpty()) {
			User admin = new User();
			admin.setName("System Admin");
			admin.setEmail("admin@cinema.com");
			admin.setPasswordHash(passwordEncoder.encode("Admin123!"));
			admin.setRole(Role.ADMIN);
			admin.setStatus(UserStatus.ACTIVE);
			userRepository.save(admin);
		}
		if (userRepository.findByEmailIgnoreCase("customer@cinema.com").isEmpty()) {
			User customer = new User();
			customer.setName("Demo Customer");
			customer.setEmail("customer@cinema.com");
			customer.setPasswordHash(passwordEncoder.encode("Customer123!"));
			customer.setRole(Role.USER);
			customer.setStatus(UserStatus.ACTIVE);
			userRepository.save(customer);
		}
	}

	private List<Movie> seedMovies() {
		if (movieRepository.count() > 0) {
			return movieRepository.findAll();
		}
		List<Movie> list = List.of(
				createMovie(
						"Avengers: Doomsday",
						"Earth's mightiest heroes unite across timelines to confront Doctor Doom before the multiverse collapses.",
						150,
						"https://placehold.co/400x600/18181b/E50914?text=Avengers%3A+Doomsday",
						MovieStatus.NOW_SHOWING,
						LocalDate.now().minusDays(10)),
				createMovie(
						"Spider-Man: Brand New Day",
						"Peter Parker balances university life and street-level vigilante action against a rising crime syndicate.",
						135,
						"https://placehold.co/400x600/1f1024/E50914?text=Spider-Man",
						MovieStatus.NOW_SHOWING,
						LocalDate.now().minusDays(5)),
				createMovie(
						"Inside Out 2",
						"Riley enters high school as brand-new emotions arrive at Headquarters and shake up the console.",
						100,
						"https://placehold.co/400x600/1e1b4b/FACC15?text=Inside+Out+2",
						MovieStatus.NOW_SHOWING,
						LocalDate.now().minusDays(20)),
				createMovie(
						"Dune: Part Three",
						"Paul Atreides faces the political and spiritual consequences of his galactic empire across Arrakis.",
						165,
						"https://placehold.co/400x600/271c19/F59E0B?text=Dune%3A+Part+Three",
						MovieStatus.UPCOMING,
						LocalDate.now().plusDays(14)));
		return movieRepository.saveAll(list);
	}

	private Movie createMovie(
			String title, String description, int durationMin, String posterUrl, MovieStatus status, LocalDate releaseDate) {
		Movie m = new Movie();
		m.setTitle(title);
		m.setDescription(description);
		m.setDurationMin(durationMin);
		m.setPosterUrl(posterUrl);
		m.setStatus(status);
		m.setReleaseDate(releaseDate);
		return m;
	}

	private List<Hall> seedCinemasHallsAndSeats() {
		if (cinemaRepository.count() > 0) {
			return hallRepository.findAll();
		}
		Cinema aeon1 = cinemaRepository.save(createCinema("Aeon Mall 1", "Sothearos Blvd, Chamkarmon, Phnom Penh"));
		Cinema aeon2 = cinemaRepository.save(createCinema("Aeon Mall 2", "Sen Sok, Phnom Penh"));
		Cinema chipMong = cinemaRepository.save(createCinema("Chip Mong Mega Mall", "Street 271, Mean Chey, Phnom Penh"));

		List<Hall> halls = new ArrayList<>();
		halls.addAll(createHallsForCinema(aeon1, false));
		halls.addAll(createHallsForCinema(aeon2, true));
		halls.addAll(createHallsForCinema(chipMong, false));
		return halls;
	}

	private Cinema createCinema(String name, String address) {
		Cinema c = new Cinema();
		c.setName(name);
		c.setAddress(address);
		return c;
	}

	private List<Hall> createHallsForCinema(Cinema cinema, boolean includeImax) {
		List<Hall> created = new ArrayList<>();
		Hall h1 = hallRepository.save(createHall(cinema, "Hall 1", HallType.TWO_D, new BigDecimal("5.00"), false));
		seedStandardSeats(h1, 4, 6);
		created.add(h1);

		Hall h2 = hallRepository.save(createHall(cinema, "Hall 2", HallType.THREE_D, new BigDecimal("7.00"), false));
		seedStandardSeats(h2, 4, 6);
		created.add(h2);

		Hall h3 = hallRepository.save(createHall(cinema, "Hall 3", HallType.VIP, new BigDecimal("12.00"), true));
		seedVipSeats(h3, 8);
		created.add(h3);

		if (includeImax) {
			Hall h4 = hallRepository.save(createHall(cinema, "Hall 4", HallType.IMAX, new BigDecimal("10.00"), false));
			seedStandardSeats(h4, 5, 8);
			created.add(h4);
		}
		return created;
	}

	private Hall createHall(Cinema cinema, String name, HallType type, BigDecimal price, boolean isVip) {
		Hall h = new Hall();
		h.setCinema(cinema);
		h.setName(name);
		h.setType(type);
		h.setTicketPrice(price);
		h.setIsVip(isVip);
		return h;
	}

	private void seedStandardSeats(Hall hall, int rows, int cols) {
		List<Seat> seats = new ArrayList<>();
		for (int r = 0; r < rows; r++) {
			String rowLabel = String.valueOf((char) ('A' + r));
			for (int c = 1; c <= cols; c++) {
				Seat s = new Seat();
				s.setHall(hall);
				s.setRowLabel(rowLabel);
				s.setSeatNumber(c);
				s.setSeatLabel(rowLabel + c);
				seats.add(s);
			}
		}
		seatRepository.saveAll(seats);
	}

	private void seedVipSeats(Hall hall, int count) {
		List<Seat> seats = new ArrayList<>();
		for (int i = 1; i <= count; i++) {
			Seat s = new Seat();
			s.setHall(hall);
			s.setRowLabel("V");
			s.setSeatNumber(i);
			s.setSeatLabel("V" + i);
			seats.add(s);
		}
		seatRepository.saveAll(seats);
	}

	private void seedShowtimes(List<Movie> movies, List<Hall> halls) {
		if (showtimeRepository.count() > 0 || movies.isEmpty() || halls.isEmpty()) {
			return;
		}
		List<Movie> showing = movies.stream().filter(m -> m.getStatus() == MovieStatus.NOW_SHOWING).toList();
		if (showing.isEmpty()) {
			return;
		}
		LocalDate day1 = LocalDate.now().plusDays(1);
		LocalDate day2 = LocalDate.now().plusDays(2);
		LocalTime[] slots = {LocalTime.of(10, 0), LocalTime.of(13, 30), LocalTime.of(17, 0), LocalTime.of(20, 15)};

		List<Showtime> showtimes = new ArrayList<>();
		for (int hIdx = 0; hIdx < halls.size(); hIdx++) {
			Hall hall = halls.get(hIdx);
			for (LocalDate date : List.of(day1, day2)) {
				for (int sIdx = 0; sIdx < slots.length; sIdx++) {
					Movie movie = showing.get((hIdx + sIdx) % showing.size());
					Showtime st = new Showtime();
					st.setHall(hall);
					st.setMovie(movie);
					st.setShowDate(date);
					st.setStartTime(slots[sIdx]);
					showtimes.add(st);
				}
			}
		}
		showtimeRepository.saveAll(showtimes);
	}

	private void seedSnacks() {
		if (snackItemRepository.count() > 0) {
			return;
		}
		snackItemRepository.saveAll(List.of(
				createSnack("Popcorn", SnackCategory.SNACK, "Large", new BigDecimal("4.50")),
				createSnack("Caramel Popcorn", SnackCategory.SNACK, "Medium", new BigDecimal("4.00")),
				createSnack("Nachos", SnackCategory.SNACK, "Regular", new BigDecimal("5.00")),
				createSnack("Coca-Cola", SnackCategory.DRINK, "Large", new BigDecimal("2.50")),
				createSnack("Pepsi", SnackCategory.DRINK, "Medium", new BigDecimal("2.00")),
				createSnack("Mineral Water", SnackCategory.DRINK, "Small", new BigDecimal("1.50"))));
	}

	private SnackItem createSnack(String name, SnackCategory category, String size, BigDecimal price) {
		SnackItem item = new SnackItem();
		item.setName(name);
		item.setCategory(category);
		item.setSize(size);
		item.setPrice(price);
		item.setActive(true);
		return item;
	}
}
