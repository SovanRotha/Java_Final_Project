package com.cinema.booking.controller;

import com.cinema.booking.dto.ApiResponse;
import com.cinema.booking.dto.CinemaDtos.LoginRequest;
import com.cinema.booking.dto.CinemaDtos.RegisterRequest;
import com.cinema.booking.dto.CinemaDtos.UserDto;
import com.cinema.booking.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/register")
	public ResponseEntity<ApiResponse<UserDto>> register(@Valid @RequestBody RegisterRequest body) {
		UserDto user = authService.register(body);
		return ResponseEntity.status(HttpStatus.CREATED)
				.body(ApiResponse.ok("Registration successful", user));
	}

	@PostMapping("/login")
	public ApiResponse<UserDto> login(@Valid @RequestBody LoginRequest body) {
		return ApiResponse.ok("Login successful", authService.login(body));
	}

	@PostMapping("/logout")
	public ApiResponse<Void> logout() {
		return ApiResponse.ok("Logged out");
	}
}
