package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.SeatStatusDto;
import com.cinema.booking.dto.CinemaDtos.ShowtimeDto;
import com.cinema.booking.dto.CinemaDtos.ShowtimeRequest;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.ShowtimeService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

	private final ShowtimeService showtimeService;
	private final AuthService authService;

	public ShowtimeController(ShowtimeService showtimeService, AuthService authService) {
		this.showtimeService = showtimeService;
		this.authService = authService;
	}

	@GetMapping
	public ApiResponse<List<ShowtimeDto>> listAll() {
		return ApiResponse.ok("Showtimes loaded", showtimeService.listAll());
	}

	@GetMapping("/movie/{movieId}")
	public ApiResponse<List<ShowtimeDto>> listByMovie(@PathVariable Long movieId) {
		return ApiResponse.ok("Showtimes loaded", showtimeService.listByMovie(movieId));
	}

	@GetMapping("/{id}")
	public ApiResponse<ShowtimeDto> getById(@PathVariable Long id) {
		return ApiResponse.ok("Showtime loaded", showtimeService.getById(id));
	}

	@GetMapping("/{id}/seats")
	public ApiResponse<List<SeatStatusDto>> getSeats(@PathVariable Long id) {
		return ApiResponse.ok("Seats loaded", showtimeService.getSeats(id));
	}

	@PostMapping
	public ApiResponse<ShowtimeDto> addShowtime(HttpServletRequest req, @Valid @RequestBody ShowtimeRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Showtime added", showtimeService.createShowtime(body));
	}

	@PutMapping("/{id}")
	public ApiResponse<ShowtimeDto> editShowtime(
			HttpServletRequest req, @PathVariable Long id, @Valid @RequestBody ShowtimeRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Showtime updated", showtimeService.updateShowtime(id, body));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<Void> removeShowtime(HttpServletRequest req, @PathVariable Long id) {
		authService.requireAdmin(req);
		showtimeService.deleteShowtime(id);
		return ApiResponse.ok("Showtime deleted");
	}
}
