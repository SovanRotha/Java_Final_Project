package com.cinema.dto;

import com.cinema.entity.Role;
import com.cinema.entity.User;
import com.cinema.entity.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class AuthDtos {

	private AuthDtos() {}

	public record RegisterRequest(
			@NotBlank(message = "Name is required")
			@Size(max = 100, message = "Name must be at most 100 characters")
			String name,

			@NotBlank(message = "Email is required")
			@Email(message = "Invalid email format")
			@Size(max = 150, message = "Email must be at most 150 characters")
			String email,

			@NotBlank(message = "Password is required")
			@Size(min = 6, max = 100, message = "Password must be 6 to 100 characters")
			String password) {}

	public record LoginRequest(
			@NotBlank(message = "Email is required")
			@Email(message = "Invalid email format")
			String email,

			@NotBlank(message = "Password is required")
			String password) {}

	public record UpdateProfileRequest(
			@NotBlank(message = "Name is required")
			@Size(max = 100, message = "Name must be at most 100 characters")
			String name,

			@NotBlank(message = "Email is required")
			@Email(message = "Invalid email format")
			@Size(max = 150, message = "Email must be at most 150 characters")
			String email,

			String currentPassword,

			@Size(min = 6, max = 100, message = "New password must be 6 to 100 characters")
			String newPassword) {}

	public record UpdateUserStatusRequest(
			@NotNull(message = "Status is required")
			UserStatus status) {}

	public record UserDto(
			Long id,
			String name,
			String email,
			Role role,
			UserStatus status,
			Instant createdAt) {

		public static UserDto from(User u) {
			return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getStatus(), u.getCreatedAt());
		}
	}

	public record AuthResponse(String token, UserDto user) {}
}
