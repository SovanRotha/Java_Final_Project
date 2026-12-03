package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.MovieDto;
import com.cinema.booking.dto.CinemaDtos.MovieRequest;
import com.cinema.booking.entity.MovieStatus;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.CatalogService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

	private final CatalogService catalogService;
	private final AuthService authService;

	public MovieController(CatalogService catalogService, AuthService authService) {
		this.catalogService = catalogService;
		this.authService = authService;
	}

	@GetMapping
	public ApiResponse<List<MovieDto>> listMovies(
			@RequestParam(required = false) String search,
			@RequestParam(required = false) MovieStatus status) {
		return ApiResponse.ok("Movies loaded", catalogService.listMovies(search, status));
	}

	@GetMapping("/{id}")
	public ApiResponse<MovieDto> getMovie(@PathVariable Long id) {
		return ApiResponse.ok("Movie loaded", catalogService.getMovie(id));
	}

	@PostMapping
	public ApiResponse<MovieDto> addMovie(HttpServletRequest req, @Valid @RequestBody MovieRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Movie added", catalogService.createMovie(body));
	}

	@PutMapping("/{id}")
	public ApiResponse<MovieDto> editMovie(
			HttpServletRequest req, @PathVariable Long id, @Valid @RequestBody MovieRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Movie updated", catalogService.updateMovie(id, body));
	}

	@DeleteMapping("/{id}")
	public ApiResponse<Void> removeMovie(HttpServletRequest req, @PathVariable Long id) {
		authService.requireAdmin(req);
		catalogService.deleteMovie(id);
		return ApiResponse.ok("Movie deleted");
	}
}
