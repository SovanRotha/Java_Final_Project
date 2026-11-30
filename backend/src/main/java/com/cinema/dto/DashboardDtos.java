package com.cinema.dto;

import com.cinema.dto.BookingDtos.BookingDto;
import com.cinema.entity.AdminLog;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class DashboardDtos {

	private DashboardDtos() {}

	public record PopularMovieDto(
			Long movieId,
			String title,
			String posterUrl,
			long bookingsCount,
			long ticketsSold,
			BigDecimal revenue) {}

	public record RevenuePointDto(String period, BigDecimal revenue, long paymentsCount) {}

	public record DashboardSummaryDto(
			long totalUsers,
			long totalCustomers,
			long totalMovies,
			long totalCinemas,
			long totalHalls,
			long totalBookings,
			long confirmedBookings,
			long cancelledBookings,
			BigDecimal totalRevenue,
			long pendingPayments,
			List<BookingDto> recentBookings,
			List<PopularMovieDto> popularMovies) {}

	public record RevenueReportDto(
			BigDecimal totalRevenue,
			List<RevenuePointDto> daily,
			List<RevenuePointDto> monthly,
			List<RevenuePointDto> yearly) {}

	public record BookingReportDto(
			long totalBookings,
			long confirmedBookings,
			long cancelledBookings,
			Map<String, Long> byStatus,
			List<BookingDto> recentBookings) {}

	public record AdminLogDto(
			Long id,
			Long adminId,
			String adminName,
			String adminEmail,
			String action,
			String description,
			Instant createdAt) {

		public static AdminLogDto from(AdminLog log) {
			return new AdminLogDto(
					log.getId(),
					log.getAdmin().getId(),
					log.getAdmin().getName(),
					log.getAdmin().getEmail(),
					log.getAction(),
					log.getDescription(),
					log.getCreatedAt());
		}
	}
}
