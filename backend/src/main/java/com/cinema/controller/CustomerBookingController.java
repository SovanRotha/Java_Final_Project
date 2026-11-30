package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.BookingDtos.BookingDto;
import com.cinema.dto.BookingDtos.CreateBookingRequest;
import com.cinema.dto.BookingDtos.CreatePaymentRequest;
import com.cinema.dto.BookingDtos.PaymentDto;
import com.cinema.entity.User;
import com.cinema.service.AuthService;
import com.cinema.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CustomerBookingController {

	private final AuthService authService;
	private final BookingService bookingService;

	public CustomerBookingController(AuthService authService, BookingService bookingService) {
		this.authService = authService;
		this.bookingService = bookingService;
	}

	@PostMapping("/bookings")
	public ResponseEntity<ApiResponse<BookingDto>> createBooking(
			HttpServletRequest request, @Valid @RequestBody CreateBookingRequest body) {
		User current = authService.requireActiveUser(request);
		BookingDto created = bookingService.createBooking(current, body);
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.ok("Booking created successfully", created));
	}

	@GetMapping("/bookings/my-bookings")
	public ApiResponse<List<BookingDto>> myBookings(HttpServletRequest request) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("My bookings fetched", bookingService.getMyBookings(current));
	}

	@GetMapping("/bookings/{id}")
	public ApiResponse<BookingDto> getBooking(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Booking fetched", bookingService.getBookingById(current, id));
	}

	@PatchMapping("/bookings/{id}/cancel")
	public ApiResponse<BookingDto> cancelBooking(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Booking cancelled", bookingService.cancelBooking(current, id));
	}

	@PostMapping("/payments")
	public ApiResponse<PaymentDto> processPayment(
			HttpServletRequest request, @Valid @RequestBody CreatePaymentRequest body) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Payment processed", bookingService.processPayment(current, body));
	}

	@GetMapping("/payments/{id}")
	public ApiResponse<PaymentDto> getPayment(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Payment fetched", bookingService.getPaymentById(current, id));
	}
}
