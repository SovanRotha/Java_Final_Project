package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.BookingDto;
import com.cinema.booking.dto.CinemaDtos.BookingRequest;
import com.cinema.booking.entity.User;
import com.cinema.booking.service.AuthService;
import com.cinema.booking.service.BookingService;
import com.cinema.booking.service.FileStorageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

	private final AuthService authService;
	private final BookingService bookingService;
	private final FileStorageService fileStorageService;

	public BookingController(
			AuthService authService,
			BookingService bookingService,
			FileStorageService fileStorageService) {
		this.authService = authService;
		this.bookingService = bookingService;
		this.fileStorageService = fileStorageService;
	}

	@PostMapping
	public ResponseEntity<ApiResponse<BookingDto>> createBooking(
			HttpServletRequest request, @Valid @RequestBody BookingRequest body) {
		User current = authService.requireUser(request);
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.ok("Booking confirmed", bookingService.createBooking(current, body)));
	}

	@GetMapping("/my-bookings")
	public ApiResponse<List<BookingDto>> myBookings(HttpServletRequest request) {
		User current = authService.requireUser(request);
		return ApiResponse.ok("Bookings loaded", bookingService.getMyBookings(current));
	}

	@GetMapping("/{id}")
	public ApiResponse<BookingDto> getBooking(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireUser(request);
		return ApiResponse.ok("Booking loaded", bookingService.getBooking(current, id));
	}

	@GetMapping(value = "/{id}/receipt-txt", produces = MediaType.TEXT_PLAIN_VALUE)
	public ResponseEntity<String> getReceiptTxt(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireUser(request);
		BookingDto dto = bookingService.getBooking(current, id);
		String txt = fileStorageService.readReceiptTxt(dto.bookingCode());
		if (txt == null) {
			fileStorageService.generateReceiptTxt(dto);
			txt = fileStorageService.readReceiptTxt(dto.bookingCode());
		}
		return ResponseEntity.ok(txt != null ? txt : "");
	}

	@PatchMapping("/{id}/cancel")
	public ApiResponse<BookingDto> cancelBooking(HttpServletRequest request, @PathVariable Long id) {
		User current = authService.requireUser(request);
		return ApiResponse.ok("Booking cancelled", bookingService.cancelBooking(current, id));
	}
}
