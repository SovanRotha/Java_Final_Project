package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.BookingDtos.BookingDto;
import com.cinema.dto.BookingDtos.PaymentDto;
import com.cinema.dto.BookingDtos.UpdateBookingStatusRequest;
import com.cinema.dto.BookingDtos.UpdatePaymentStatusRequest;
import com.cinema.entity.User;
import com.cinema.service.AuthService;
import com.cinema.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin management of bookings and payment transactions.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminBookingController {

	private final AuthService authService;
	private final BookingService bookingService;

	public AdminBookingController(AuthService authService, BookingService bookingService) {
		this.authService = authService;
		this.bookingService = bookingService;
	}

	@GetMapping("/bookings")
	public ApiResponse<List<BookingDto>> listBookings(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Bookings loaded", bookingService.listAllBookings());
	}

	@GetMapping("/bookings/{id}")
	public ApiResponse<BookingDto> getBooking(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Booking loaded", bookingService.getBookingById(admin, id));
	}

	@PatchMapping("/bookings/{id}/status")
	public ApiResponse<BookingDto> updateBookingStatus(
			HttpServletRequest request,
			@PathVariable Long id,
			@Valid @RequestBody UpdateBookingStatusRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Booking status updated",
				bookingService.updateBookingStatus(admin, id, body.status()));
	}

	@GetMapping("/payments")
	public ApiResponse<List<PaymentDto>> listPayments(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Payments loaded", bookingService.listAllPayments());
	}

	@GetMapping("/payments/{id}")
	public ApiResponse<PaymentDto> getPayment(HttpServletRequest request, @PathVariable Long id) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Payment loaded", bookingService.getPaymentById(admin, id));
	}

	@PatchMapping("/payments/{id}/status")
	public ApiResponse<PaymentDto> updatePaymentStatus(
			HttpServletRequest request,
			@PathVariable Long id,
			@Valid @RequestBody UpdatePaymentStatusRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("Payment status updated", bookingService.updatePaymentStatus(admin, id, body));
	}
}
