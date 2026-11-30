package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.CatalogDtos.CinemaDto;
import com.cinema.dto.CatalogDtos.HallDto;
import com.cinema.dto.CatalogDtos.MovieDto;
import com.cinema.dto.CatalogDtos.ShowtimeDto;
import com.cinema.dto.CatalogDtos.ShowtimeSeatDto;
import com.cinema.dto.CatalogDtos.SnackDto;
import com.cinema.entity.MovieStatus;
import com.cinema.service.CatalogService;
import com.cinema.service.ShowtimeService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CustomerCatalogController {

	private final CatalogService catalogService;
	private final ShowtimeService showtimeService;

	public CustomerCatalogController(CatalogService catalogService, ShowtimeService showtimeService) {
		this.catalogService = catalogService;
		this.showtimeService = showtimeService;
	}

	@GetMapping("/movies")
	public ApiResponse<List<MovieDto>> listMovies(
			@RequestParam(required = false) String search,
			@RequestParam(required = false) MovieStatus status) {
		return ApiResponse.ok("Movies fetched", catalogService.listMovies(search, status));
	}

	@GetMapping("/movies/now-showing")
	public ApiResponse<List<MovieDto>> nowShowing(@RequestParam(required = false) String search) {
		return ApiResponse.ok("Now showing movies fetched",
				catalogService.listMovies(search, MovieStatus.NOW_SHOWING));
	}

	@GetMapping("/movies/upcoming")
	public ApiResponse<List<MovieDto>> upcoming(@RequestParam(required = false) String search) {
		return ApiResponse.ok("Upcoming movies fetched",
				catalogService.listMovies(search, MovieStatus.UPCOMING));
	}

	@GetMapping("/movies/{id}")
	public ApiResponse<MovieDto> getMovie(@PathVariable Long id) {
		return ApiResponse.ok("Movie fetched", catalogService.getMovie(id));
	}

	@GetMapping("/cinemas")
	public ApiResponse<List<CinemaDto>> listCinemas() {
		return ApiResponse.ok("Cinemas fetched", catalogService.listCinemas());
	}

	@GetMapping("/cinemas/{id}")
	public ApiResponse<CinemaDto> getCinema(@PathVariable Long id) {
		return ApiResponse.ok("Cinema fetched", catalogService.getCinema(id));
	}

	@GetMapping("/cinemas/{id}/halls")
	public ApiResponse<List<HallDto>> listCinemaHalls(@PathVariable Long id) {
		return ApiResponse.ok("Halls fetched", catalogService.listHalls(id));
	}

	@GetMapping("/showtimes")
	public ApiResponse<List<ShowtimeDto>> listShowtimes(
			@RequestParam(required = false) Long cinemaId,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
		return ApiResponse.ok("Showtimes fetched", showtimeService.listAll(cinemaId, showDate));
	}

	@GetMapping("/showtimes/{id}")
	public ApiResponse<ShowtimeDto> getShowtime(@PathVariable Long id) {
		return ApiResponse.ok("Showtime fetched", showtimeService.getById(id));
	}

	@GetMapping("/showtimes/movie/{movieId}")
	public ApiResponse<List<ShowtimeDto>> listShowtimesByMovie(@PathVariable Long movieId) {
		return ApiResponse.ok("Movie showtimes fetched", showtimeService.listByMovie(movieId));
	}

	@GetMapping("/showtimes/{showtimeId}/seats")
	public ApiResponse<List<ShowtimeSeatDto>> getShowtimeSeats(@PathVariable Long showtimeId) {
		return ApiResponse.ok("Seats fetched", showtimeService.getShowtimeSeats(showtimeId));
	}

	@GetMapping("/snacks")
	public ApiResponse<List<SnackDto>> listSnacks() {
		return ApiResponse.ok("Snacks fetched", catalogService.listActiveSnacks());
	}
}
