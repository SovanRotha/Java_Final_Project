package com.cinema.service;

import com.cinema.dto.BookingDtos.BookingDto;
import com.cinema.dto.DashboardDtos.BookingReportDto;
import com.cinema.dto.DashboardDtos.DashboardSummaryDto;
import com.cinema.dto.DashboardDtos.PopularMovieDto;
import com.cinema.dto.DashboardDtos.RevenuePointDto;
import com.cinema.dto.DashboardDtos.RevenueReportDto;
import com.cinema.entity.Booking;
import com.cinema.entity.BookingStatus;
import com.cinema.entity.Movie;
import com.cinema.entity.Payment;
import com.cinema.entity.PaymentStatus;
import com.cinema.entity.Role;
import com.cinema.repository.BookingRepository;
import com.cinema.repository.CinemaRepository;
import com.cinema.repository.HallRepository;
import com.cinema.repository.MovieRepository;
import com.cinema.repository.PaymentRepository;
import com.cinema.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

	private static final DateTimeFormatter DAILY_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneOffset.UTC);
	private static final DateTimeFormatter MONTHLY_FMT = DateTimeFormatter.ofPattern("yyyy-MM").withZone(ZoneOffset.UTC);
	private static final DateTimeFormatter YEARLY_FMT = DateTimeFormatter.ofPattern("yyyy").withZone(ZoneOffset.UTC);

	private final UserRepository userRepository;
	private final MovieRepository movieRepository;
	private final CinemaRepository cinemaRepository;
	private final HallRepository hallRepository;
	private final BookingRepository bookingRepository;
	private final PaymentRepository paymentRepository;
	private final BookingService bookingService;

	public DashboardService(
			UserRepository userRepository,
			MovieRepository movieRepository,
			CinemaRepository cinemaRepository,
			HallRepository hallRepository,
			BookingRepository bookingRepository,
			PaymentRepository paymentRepository,
			BookingService bookingService) {
		this.userRepository = userRepository;
		this.movieRepository = movieRepository;
		this.cinemaRepository = cinemaRepository;
		this.hallRepository = hallRepository;
		this.bookingRepository = bookingRepository;
		this.paymentRepository = paymentRepository;
		this.bookingService = bookingService;
	}

	public DashboardSummaryDto getSummary() {
		long totalUsers = userRepository.count();
		long totalCustomers = userRepository.countByRole(Role.USER);
		long totalMovies = movieRepository.count();
		long totalCinemas = cinemaRepository.count();
		long totalHalls = hallRepository.count();

		List<Booking> allBookings = bookingRepository.findAllWithDetails();
		long totalBookings = allBookings.size();
		long confirmedBookings = allBookings.stream().filter(b -> b.getStatus() == BookingStatus.CONFIRMED).count();
		long cancelledBookings = allBookings.stream().filter(b -> b.getStatus() == BookingStatus.CANCELLED).count();

		List<Payment> paidPayments = paymentRepository.findByStatusOrderByPaidAtDesc(PaymentStatus.PAID);
		BigDecimal totalRevenue = paidPayments.stream()
				.map(Payment::getAmount)
				.reduce(BigDecimal.ZERO, BigDecimal::add);
		long pendingPayments = paymentRepository.countByStatus(PaymentStatus.PENDING);

		List<BookingDto> recentBookings = bookingService.assembleBookings(
				allBookings.stream().limit(8).toList());

		List<PopularMovieDto> popularMovies = computePopularMovies(allBookings);

		return new DashboardSummaryDto(
				totalUsers, totalCustomers, totalMovies, totalCinemas, totalHalls,
				totalBookings, confirmedBookings, cancelledBookings,
				totalRevenue, pendingPayments, recentBookings, popularMovies);
	}

	public RevenueReportDto getRevenueReport() {
		List<Payment> paid = paymentRepository.findByStatusOrderByPaidAtDesc(PaymentStatus.PAID);
		BigDecimal totalRevenue = paid.stream()
				.map(Payment::getAmount)
				.reduce(BigDecimal.ZERO, BigDecimal::add);

		return new RevenueReportDto(
				totalRevenue,
				aggregateByPeriod(paid, DAILY_FMT),
				aggregateByPeriod(paid, MONTHLY_FMT),
				aggregateByPeriod(paid, YEARLY_FMT));
	}

	public BookingReportDto getBookingReport() {
		List<Booking> all = bookingRepository.findAllWithDetails();
		long confirmed = all.stream().filter(b -> b.getStatus() == BookingStatus.CONFIRMED).count();
		long cancelled = all.stream().filter(b -> b.getStatus() == BookingStatus.CANCELLED).count();
		Map<String, Long> byStatus = new LinkedHashMap<>();
		byStatus.put("CONFIRMED", confirmed);
		byStatus.put("CANCELLED", cancelled);

		List<BookingDto> recent = bookingService.assembleBookings(all.stream().limit(20).toList());
		return new BookingReportDto(all.size(), confirmed, cancelled, byStatus, recent);
	}

	private List<RevenuePointDto> aggregateByPeriod(List<Payment> paid, DateTimeFormatter fmt) {
		Map<String, BigDecimal> sums = new TreeMap<>();
		Map<String, Long> counts = new TreeMap<>();
		for (Payment p : paid) {
			Instant ts = p.getPaidAt() != null ? p.getPaidAt() : p.getCreatedAt();
			String key = fmt.format(ts);
			sums.merge(key, p.getAmount(), BigDecimal::add);
			counts.merge(key, 1L, Long::sum);
		}
		return sums.entrySet().stream()
				.map(e -> new RevenuePointDto(e.getKey(), e.getValue(), counts.getOrDefault(e.getKey(), 0L)))
				.toList();
	}

	private List<PopularMovieDto> computePopularMovies(List<Booking> allBookings) {
		Map<Long, MovieStats> statsMap = new HashMap<>();
		for (Booking b : allBookings) {
			if (b.getStatus() != BookingStatus.CONFIRMED) {
				continue;
			}
			Movie m = b.getShowtime().getMovie();
			MovieStats ms = statsMap.computeIfAbsent(m.getId(), k -> new MovieStats(m));
			ms.bookingsCount++;
			ms.ticketsSold += b.getTicketQuantity();
			ms.revenue = ms.revenue.add(b.getTotal());
		}
		return statsMap.values().stream()
				.sorted(Comparator.comparingLong((MovieStats s) -> s.ticketsSold).reversed())
				.limit(5)
				.map(s -> new PopularMovieDto(
						s.movie.getId(), s.movie.getTitle(), s.movie.getPosterUrl(),
						s.bookingsCount, s.ticketsSold, s.revenue))
				.toList();
	}

	private static class MovieStats {
		final Movie movie;
		long bookingsCount = 0;
		long ticketsSold = 0;
		BigDecimal revenue = BigDecimal.ZERO;

		MovieStats(Movie movie) {
			this.movie = movie;
		}
	}
}
