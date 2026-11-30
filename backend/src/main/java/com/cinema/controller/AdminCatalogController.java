package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.CatalogDtos.CinemaDto;
import com.cinema.dto.CatalogDtos.CinemaRequest;
import com.cinema.dto.CatalogDtos.GenerateSeatsRequest;
import com.cinema.dto.CatalogDtos.HallDto;
import com.cinema.dto.CatalogDtos.HallRequest;
import com.cinema.dto.CatalogDtos.MovieDto;
import com.cinema.dto.CatalogDtos.MovieRequest;
import com.cinema.dto.CatalogDtos.SeatDto;
import com.cinema.dto.CatalogDtos.SeatRequest;
import com.cinema.dto.CatalogDtos.ShowtimeDto;
import com.cinema.dto.CatalogDtos.ShowtimeRequest;
import com.cinema.dto.CatalogDtos.SnackDto;
import com.cinema.dto.CatalogDtos.SnackRequest;
import com.cinema.entity.MovieStatus;
import com.cinema.entity.User;
import com.cinema.service.AuthService;
import com.cinema.service.CatalogService;
import com.cinema.service.ShowtimeService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin CRUD for movies, cinemas, halls, seats, showtimes and snacks.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

	private final AuthService authService;
	private final CatalogService catalogService;
	private final ShowtimeService showtimeService;

	public AdminCatalogController(
			AuthService authService, CatalogService catalogService, ShowtimeService showtimeService) {
		this.authService = authService;
		this.catalogService = catalogService;
		this.showtimeService = showtimeService;
	}

	private static <T> ResponseEntity<ApiResponse<T>> created(String message, T data) {
		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(message, data));
	}

	// ----- Movies -----
	@PostMapping("/movies")
	public ResponseEntity<ApiResponse<MovieDto>> createMovie(
			HttpServletRequest request, @Valid @RequestBody MovieRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Movie created successfully", catalogService.createMovie(admin, body));
	}

	@GetMapping("/movies")
	public ApiResponse<List<MovieDto>> listMovies(
			HttpServletRequest request,
			@RequestParam(required = false) String search,
			@RequestParam(required = false) MovieStatus status) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Movies loaded", catalogService.listMovies(search, status));
	}

	@GetMapping("/movies/{id}")
	public ApiResponse<MovieDto> getMovie(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Movie loaded", catalogService.getMovie(id));
	}

	@PutMapping("/movies/{id}")
	public ApiResponse<MovieDto> updateMovie(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody MovieRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Movie updated successfully", catalogService.updateMovie(admin, id, body));
	}

	@DeleteMapping("/movies/{id}")
	public ApiResponse<Void> deleteMovie(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		catalogService.deleteMovie(admin, id);
		return ApiResponse.ok("Movie deleted successfully");
	}

	// ----- Cinemas -----
	@PostMapping("/cinemas")
	public ResponseEntity<ApiResponse<CinemaDto>> createCinema(
			HttpServletRequest request, @Valid @RequestBody CinemaRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Cinema created successfully", catalogService.createCinema(admin, body));
	}

	@GetMapping("/cinemas")
	public ApiResponse<List<CinemaDto>> listCinemas(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Cinemas loaded", catalogService.listCinemas());
	}

	@GetMapping("/cinemas/{id}")
	public ApiResponse<CinemaDto> getCinema(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Cinema loaded", catalogService.getCinema(id));
	}

	@PutMapping("/cinemas/{id}")
	public ApiResponse<CinemaDto> updateCinema(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody CinemaRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Cinema updated successfully", catalogService.updateCinema(admin, id, body));
	}

	@DeleteMapping("/cinemas/{id}")
	public ApiResponse<Void> deleteCinema(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		catalogService.deleteCinema(admin, id);
		return ApiResponse.ok("Cinema deleted successfully");
	}

	// ----- Halls -----
	@PostMapping("/halls")
	public ResponseEntity<ApiResponse<HallDto>> createHall(
			HttpServletRequest request, @Valid @RequestBody HallRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Hall created successfully", catalogService.createHall(admin, body));
	}

	@GetMapping("/halls")
	public ApiResponse<List<HallDto>> listHalls(
			HttpServletRequest request, @RequestParam(required = false) Long cinemaId) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Halls loaded", catalogService.listHalls(cinemaId));
	}

	@GetMapping("/halls/{id}")
	public ApiResponse<HallDto> getHall(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Hall loaded", catalogService.getHall(id));
	}

	@PutMapping("/halls/{id}")
	public ApiResponse<HallDto> updateHall(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody HallRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Hall updated successfully", catalogService.updateHall(admin, id, body));
	}

	@DeleteMapping("/halls/{id}")
	public ApiResponse<Void> deleteHall(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		catalogService.deleteHall(admin, id);
		return ApiResponse.ok("Hall deleted successfully");
	}

	// ----- Seats -----
	@PostMapping("/seats")
	public ResponseEntity<ApiResponse<SeatDto>> createSeat(
			HttpServletRequest request, @Valid @RequestBody SeatRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Seat created successfully", catalogService.createSeat(admin, body));
	}

	@PostMapping("/seats/generate")
	public ResponseEntity<ApiResponse<List<SeatDto>>> generateSeats(
			HttpServletRequest request, @Valid @RequestBody GenerateSeatsRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Seats generated successfully", catalogService.generateSeats(admin, body));
	}

	@GetMapping("/seats/hall/{hallId}")
	public ApiResponse<List<SeatDto>> listSeats(HttpServletRequest request, @PathVariable Long hallId) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Seats loaded", catalogService.listSeatsByHall(hallId));
	}

	@PutMapping("/seats/{id}")
	public ApiResponse<SeatDto> updateSeat(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody SeatRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Seat updated successfully", catalogService.updateSeat(admin, id, body));
	}

	@DeleteMapping("/seats/{id}")
	public ApiResponse<Void> deleteSeat(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		catalogService.deleteSeat(admin, id);
		return ApiResponse.ok("Seat deleted successfully");
	}

	// ----- Showtimes -----
	@PostMapping("/showtimes")
	public ResponseEntity<ApiResponse<ShowtimeDto>> createShowtime(
			HttpServletRequest request, @Valid @RequestBody ShowtimeRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Showtime created successfully", showtimeService.createShowtime(admin, body));
	}

	@GetMapping("/showtimes")
	public ApiResponse<List<ShowtimeDto>> listShowtimes(
			HttpServletRequest request,
			@RequestParam(required = false) Long cinemaId,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Showtimes loaded", showtimeService.listAll(cinemaId, showDate));
	}

	@GetMapping("/showtimes/{id}")
	public ApiResponse<ShowtimeDto> getShowtime(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Showtime loaded", showtimeService.getById(id));
	}

	@PutMapping("/showtimes/{id}")
	public ApiResponse<ShowtimeDto> updateShowtime(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody ShowtimeRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Showtime updated successfully", showtimeService.updateShowtime(admin, id, body));
	}

	@DeleteMapping("/showtimes/{id}")
	public ApiResponse<Void> deleteShowtime(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		showtimeService.deleteShowtime(admin, id);
		return ApiResponse.ok("Showtime deleted successfully");
	}

	// ----- Snacks -----
	@PostMapping("/snacks")
	public ResponseEntity<ApiResponse<SnackDto>> createSnack(
			HttpServletRequest request, @Valid @RequestBody SnackRequest body) {
		User admin = authService.requireAdmin(request);
		return created("Snack created successfully", catalogService.createSnack(admin, body));
	}

	@GetMapping("/snacks")
	public ApiResponse<List<SnackDto>> listSnacks(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Snacks loaded", catalogService.listAllSnacks());
	}

	@GetMapping("/snacks/{id}")
	public ApiResponse<SnackDto> getSnack(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Snack loaded", catalogService.getSnack(id));
	}

	@PutMapping("/snacks/{id}")
	public ApiResponse<SnackDto> updateSnack(
			HttpServletRequest request, @PathVariable Long id, @Valid @RequestBody SnackRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Snack updated successfully", catalogService.updateSnack(admin, id, body));
	}

	@DeleteMapping("/snacks/{id}")
	public ApiResponse<Void> deleteSnack(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		catalogService.deleteSnack(admin, id);
		return ApiResponse.ok("Snack deleted successfully");
	}
}
