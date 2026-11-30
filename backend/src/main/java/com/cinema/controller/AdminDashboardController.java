package com.cinema.controller;

import com.cinema.dto.ApiResponse;
import com.cinema.dto.AuthDtos.UpdateUserStatusRequest;
import com.cinema.dto.AuthDtos.UserDto;
import com.cinema.dto.DashboardDtos.AdminLogDto;
import com.cinema.dto.DashboardDtos.BookingReportDto;
import com.cinema.dto.DashboardDtos.DashboardSummaryDto;
import com.cinema.dto.DashboardDtos.RevenueReportDto;
import com.cinema.entity.User;
import com.cinema.service.AdminLogService;
import com.cinema.service.AuthService;
import com.cinema.service.DashboardService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

	private final AuthService authService;
	private final DashboardService dashboardService;
	private final AdminLogService adminLogService;

	public AdminDashboardController(
			AuthService authService,
			DashboardService dashboardService,
			AdminLogService adminLogService) {
		this.authService = authService;
		this.dashboardService = dashboardService;
		this.adminLogService = adminLogService;
	}

	@GetMapping("/dashboard")
	public ApiResponse<DashboardSummaryDto> dashboard(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Dashboard loaded", dashboardService.getSummary());
	}

	@GetMapping("/dashboard/revenue")
	public ApiResponse<RevenueReportDto> revenueReport(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Revenue report loaded", dashboardService.getRevenueReport());
	}

	@GetMapping("/dashboard/bookings")
	public ApiResponse<BookingReportDto> bookingReport(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Booking report loaded", dashboardService.getBookingReport());
	}

	@GetMapping("/users")
	public ApiResponse<List<UserDto>> listUsers(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Users loaded", authService.listUsers());
	}

	@GetMapping("/users/{id}")
	public ApiResponse<UserDto> getUser(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("User loaded", authService.getUserById(id));
	}

	@PatchMapping("/users/{id}/status")
	public ApiResponse<UserDto> updateUserStatus(
			HttpServletRequest request,
			@PathVariable Long id,
			@Valid @RequestBody UpdateUserStatusRequest body) {
		User admin = authService.requireAdmin(request);
		return ApiResponse.ok("User status updated", authService.updateUserStatus(admin, id, body.status()));
	}

	@GetMapping("/logs")
	public ApiResponse<List<AdminLogDto>> listLogs(HttpServletRequest request) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Admin logs loaded", adminLogService.listAll());
	}

	@GetMapping("/logs/{id}")
	public ApiResponse<AdminLogDto> getLog(HttpServletRequest request, @PathVariable Long id) {
		authService.requireAdmin(request);
		return ApiResponse.ok("Admin log loaded", adminLogService.getById(id));
	}
}
