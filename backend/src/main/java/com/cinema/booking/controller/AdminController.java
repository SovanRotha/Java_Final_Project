package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.BookingDto;
import com.cinema.booking.dto.CinemaDtos.DashboardDto;
import com.cinema.booking.dto.CinemaDtos.UserDto;
import com.cinema.booking.entity.User;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin dashboard, customer listing, and booking cancellation endpoints.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final AuthService authService;
	private final BookingService bookingService;

	public AdminController(AuthService authService, BookingService bookingService) {
		this.authService = authService;
		this.bookingService = bookingService;
	}

	@GetMapping("/dashboard")
	public ApiResponse<DashboardDto> dashboard(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Dashboard loaded", bookingService.getDashboard());
	}

	@GetMapping("/customers")
	public ApiResponse<List<UserDto>> listCustomers(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Customers loaded", authService.listCustomers());
	}

	@GetMapping("/bookings")
	public ApiResponse<List<BookingDto>> listBookings(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Bookings loaded", bookingService.listAllBookings());
	}

	@PatchMapping("/bookings/{id}/cancel")
	public ApiResponse<BookingDto> cancelBooking(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Booking cancelled", bookingService.cancelBooking(admin, id));
	}
}
