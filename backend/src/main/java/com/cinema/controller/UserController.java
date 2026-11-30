package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.AuthDtos.UpdateProfileRequest;
import com.cinema.dto.AuthDtos.UserDto;
import com.cinema.entity.User;
import com.cinema.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

	private final AuthService authService;

	public UserController(AuthService authService) {
		this.authService = authService;
	}

	@GetMapping("/me")
	public ApiResponse<UserDto> me(HttpServletRequest request) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Profile loaded", UserDto.from(current));
	}

	@PutMapping("/me")
	public ApiResponse<UserDto> updateMe(
			HttpServletRequest request, @Valid @RequestBody UpdateProfileRequest body) {
		User current = authService.requireActiveUser(request);
		return ApiResponse.ok("Profile updated", authService.updateProfile(current, body));
	}
}
