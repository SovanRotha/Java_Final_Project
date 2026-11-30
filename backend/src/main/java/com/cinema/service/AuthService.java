package com.cinema.service;

import com.cinema.dto.AuthDtos.AuthResponse;
import com.cinema.dto.AuthDtos.LoginRequest;
import com.cinema.dto.AuthDtos.RegisterRequest;
import com.cinema.dto.AuthDtos.UpdateProfileRequest;
import com.cinema.dto.AuthDtos.UserDto;
import com.cinema.entity.Role;
import com.cinema.entity.User;
import com.cinema.entity.UserSession;
import com.cinema.entity.UserStatus;
import com.cinema.exception.AppException;
import com.cinema.repository.UserRepository;
import com.cinema.repository.UserSessionRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Simple session-based authentication and role checking without Spring Security filters or JWT.
 */
@Service
public class AuthService {

	private static final long SESSION_DAYS = 7;

	private final UserRepository userRepository;
	private final UserSessionRepository sessionRepository;
	private final BCryptPasswordEncoder passwordEncoder;
	private final AdminLogService adminLogService;

	public AuthService(
			UserRepository userRepository,
			UserSessionRepository sessionRepository,
			BCryptPasswordEncoder passwordEncoder,
			AdminLogService adminLogService) {
		this.userRepository = userRepository;
		this.sessionRepository = sessionRepository;
		this.passwordEncoder = passwordEncoder;
		this.adminLogService = adminLogService;
	}

	@Transactional
	public AuthResponse register(RegisterRequest req) {
		String email = req.email().trim().toLowerCase();
		if (userRepository.existsByEmailIgnoreCase(email)) {
			throw AppException.conflict("Email is already registered");
		}
		User user = new User();
		user.setName(req.name().trim());
		user.setEmail(email);
		user.setPasswordHash(passwordEncoder.encode(req.password()));
		user.setRole(Role.USER);
		user.setStatus(UserStatus.ACTIVE);
		User saved = userRepository.save(user);

		String token = createSession(saved);
		return new AuthResponse(token, UserDto.from(saved));
	}

	@Transactional
	public AuthResponse login(LoginRequest req) {
		String email = req.email().trim().toLowerCase();
		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> AppException.unauthorized("Invalid email or password"));

		if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
			throw AppException.unauthorized("Invalid email or password");
		}
		if (user.getStatus() == UserStatus.SUSPENDED) {
			throw AppException.forbidden("Account is suspended. Please contact an administrator.");
		}
		String token = createSession(user);
		return new AuthResponse(token, UserDto.from(user));
	}

	@Transactional
	public void logout(HttpServletRequest request) {
		String token = extractToken(request);
		if (token != null && !token.isBlank()) {
			sessionRepository.deleteByToken(token);
		}
	}

	public User requireActiveUser(HttpServletRequest request) {
		String token = extractToken(request);
		if (token == null || token.isBlank()) {
			throw AppException.unauthorized("Authentication required. Please log in.");
		}
		UserSession session = sessionRepository.findByTokenWithUser(token)
				.orElseThrow(() -> AppException.unauthorized("Invalid or expired session"));
		if (session.getExpiresAt().isBefore(Instant.now())) {
			throw AppException.unauthorized("Session expired. Please log in again.");
		}
		User user = session.getUser();
		if (user.getStatus() == UserStatus.SUSPENDED) {
			throw AppException.forbidden("Account is suspended");
		}
		return user;
	}

	public User requireAdmin(HttpServletRequest request) {
		User user = requireActiveUser(request);
		if (user.getRole() != Role.ADMIN) {
			throw AppException.forbidden("Administrator access required");
		}
		return user;
	}

	@Transactional
	public UserDto updateProfile(User currentUser, UpdateProfileRequest req) {
		String email = req.email().trim().toLowerCase();
		userRepository.findByEmailIgnoreCase(email).ifPresent(existing -> {
			if (!existing.getId().equals(currentUser.getId())) {
				throw AppException.conflict("Email is already in use by another account");
			}
		});

		currentUser.setName(req.name().trim());
		currentUser.setEmail(email);

		if (req.newPassword() != null && !req.newPassword().isBlank()) {
			if (req.currentPassword() == null || !passwordEncoder.matches(req.currentPassword(), currentUser.getPasswordHash())) {
				throw AppException.badRequest("Current password is incorrect");
			}
			currentUser.setPasswordHash(passwordEncoder.encode(req.newPassword()));
		}

		User saved = userRepository.save(currentUser);
		return UserDto.from(saved);
	}

	public List<UserDto> listUsers() {
		return userRepository.findAllByOrderByCreatedAtDesc().stream()
				.map(UserDto::from)
				.toList();
	}

	public UserDto getUserById(Long id) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> AppException.notFound("User not found"));
		return UserDto.from(user);
	}

	@Transactional
	public UserDto updateUserStatus(User admin, Long targetUserId, UserStatus status) {
		if (admin.getId().equals(targetUserId) && status == UserStatus.SUSPENDED) {
			throw AppException.badRequest("Administrators cannot suspend their own account");
		}
		User target = userRepository.findById(targetUserId)
				.orElseThrow(() -> AppException.notFound("User not found"));
		target.setStatus(status);
		User saved = userRepository.save(target);

		if (status == UserStatus.SUSPENDED) {
			sessionRepository.deleteByUserId(targetUserId);
		}
		adminLogService.log(admin, "UPDATE_USER_STATUS",
				"Set user " + target.getEmail() + " status to " + status);
		return UserDto.from(saved);
	}

	private String createSession(User user) {
		UserSession session = new UserSession();
		session.setUser(user);
		session.setToken(UUID.randomUUID().toString());
		session.setExpiresAt(Instant.now().plus(SESSION_DAYS, ChronoUnit.DAYS));
		sessionRepository.save(session);
		return session.getToken();
	}

	public String extractToken(HttpServletRequest request) {
		String header = request.getHeader("X-Session-Token");
		if (header != null && !header.isBlank()) {
			return header.trim();
		}
		String auth = request.getHeader("Authorization");
		if (auth != null && auth.startsWith("Bearer ")) {
			return auth.substring(7).trim();
		}
		return null;
	}
}
