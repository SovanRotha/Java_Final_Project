package com.cinema.booking.service;

import com.cinema.booking.dto.CinemaDtos.LoginRequest;
import com.cinema.booking.dto.CinemaDtos.RegisterRequest;
import com.cinema.booking.dto.CinemaDtos.UserDto;
import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.User;
import com.cinema.booking.exception.AppException;
import com.cinema.booking.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Handles simple registration, login, and role checks using the X-User-Id header.
 */
@Service
public class AuthService {

	private final UserRepository userRepository;
	private final FileStorageService fileStorageService;
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	public AuthService(UserRepository userRepository, FileStorageService fileStorageService) {
		this.userRepository = userRepository;
		this.fileStorageService = fileStorageService;
	}

	public UserDto register(RegisterRequest req) {
		String email = req.email().trim().toLowerCase();
		if (userRepository.existsByEmailIgnoreCase(email)) {
			throw AppException.conflict("Email is already registered");
		}
		User user = new User(
				req.name().trim(),
				email,
				passwordEncoder.encode(req.password()),
				Role.USER);
		User saved = userRepository.save(user);
		fileStorageService.saveCustomer(saved);
		return UserDto.from(saved);
	}

	public UserDto login(LoginRequest req) {
		String email = req.email().trim().toLowerCase();
		User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
		if (user == null) {
			throw AppException.unauthorized("Invalid email or password");
		}

		if (!passwordEncoder.matches(req.password(), user.getPassword())) {
			throw AppException.unauthorized("Invalid email or password");
		}
		return UserDto.from(user);
	}

	public User requireUser(HttpServletRequest request) {
		String header = request.getHeader("X-User-Id");
		if (header == null || header.isBlank()) {
			throw AppException.unauthorized("Please log in first");
		}
		try {
			Long userId = Long.parseLong(header.trim());
			User user = userRepository.findById(userId).orElse(null);
			if (user == null) {
				throw AppException.unauthorized("User account not found");
			}
			return user;
		} catch (NumberFormatException ex) {
			throw AppException.unauthorized("Invalid user header");
		}
	}

	public User requireAdmin(HttpServletRequest request) {
		User user = requireUser(request);
		if (user.getRole() != Role.ADMIN) {
			throw AppException.forbidden("Administrator access required");
		}
		return user;
	}

	public List<UserDto> listCustomers() {
		List<User> users = userRepository.findByRoleOrderByCreatedAtDesc(Role.USER);
		List<UserDto> result = new ArrayList<>();
		for (User u : users) {
			result.add(UserDto.from(u));
		}
		return result;
	}
}
