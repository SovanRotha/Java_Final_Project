package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.CinemaDto;
import com.cinema.booking.dto.CinemaDtos.CinemaRequest;
import com.cinema.booking.dto.CinemaDtos.HallDto;
import com.cinema.booking.dto.CinemaDtos.HallRequest;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.CatalogService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CinemaHallController {

	private final CatalogService catalogService;
	private final AuthService authService;

	public CinemaHallController(CatalogService catalogService, AuthService authService) {
		this.catalogService = catalogService;
		this.authService = authService;
	}

	@GetMapping("/cinemas")
	public ApiResponse<List<CinemaDto>> listCinemas() {
		return ApiResponse.ok("Cinemas loaded", catalogService.listCinemas());
	}

	@PostMapping("/cinemas")
	public ApiResponse<CinemaDto> addCinema(HttpServletRequest req, @Valid @RequestBody CinemaRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Cinema added", catalogService.createCinema(body));
	}

	@DeleteMapping("/cinemas/{id}")
	public ApiResponse<Void> removeCinema(HttpServletRequest req, @PathVariable Long id) {
		authService.requireAdmin(req);
		catalogService.deleteCinema(id);
		return ApiResponse.ok("Cinema deleted");
	}

	@GetMapping("/halls")
	public ApiResponse<List<HallDto>> listHalls(@RequestParam(required = false) Long cinemaId) {
		return ApiResponse.ok("Halls loaded", catalogService.listHalls(cinemaId));
	}

	@PostMapping("/halls")
	public ApiResponse<HallDto> addHall(HttpServletRequest req, @Valid @RequestBody HallRequest body) {
		authService.requireAdmin(req);
		return ApiResponse.ok("Hall added", catalogService.createHall(body));
	}

	@DeleteMapping("/halls/{id}")
	public ApiResponse<Void> removeHall(HttpServletRequest req, @PathVariable Long id) {
		authService.requireAdmin(req);
		catalogService.deleteHall(id);
		return ApiResponse.ok("Hall deleted");
	}
}
