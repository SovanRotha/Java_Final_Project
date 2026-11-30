package com.cinema.service;

import com.cinema.dto.BookingDtos.BookingDto;
import com.cinema.dto.BookingDtos.CreateBookingRequest;
import com.cinema.dto.BookingDtos.CreatePaymentRequest;
import com.cinema.dto.BookingDtos.PaymentDto;
import com.cinema.dto.BookingDtos.SnackOrderItem;
import com.cinema.dto.BookingDtos.UpdatePaymentStatusRequest;
import com.cinema.entity.Booking;
import com.cinema.entity.BookingSeat;
import com.cinema.entity.BookingSnack;
import com.cinema.entity.BookingStatus;
import com.cinema.entity.Payment;
import com.cinema.entity.PaymentMethod;
import com.cinema.entity.PaymentStatus;
import com.cinema.entity.Role;
import com.cinema.entity.Seat;
import com.cinema.entity.Showtime;
import com.cinema.entity.SnackItem;
import com.cinema.entity.User;
import com.cinema.entity.UserStatus;
import com.cinema.exception.AppException;
import com.cinema.repository.BookingRepository;
import com.cinema.repository.BookingSeatRepository;
import com.cinema.repository.BookingSnackRepository;
import com.cinema.repository.PaymentRepository;
import com.cinema.repository.SeatRepository;
import com.cinema.repository.ShowtimeRepository;
import com.cinema.repository.SnackItemRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookingService {

	private final BookingRepository bookingRepository;
	private final BookingSeatRepository bookingSeatRepository;
	private final BookingSnackRepository bookingSnackRepository;
	private final PaymentRepository paymentRepository;
	private final ShowtimeRepository showtimeRepository;
	private final SeatRepository seatRepository;
	private final SnackItemRepository snackItemRepository;
	private final AdminLogService adminLogService;

	public BookingService(
			BookingRepository bookingRepository,
			BookingSeatRepository bookingSeatRepository,
			BookingSnackRepository bookingSnackRepository,
			PaymentRepository paymentRepository,
			ShowtimeRepository showtimeRepository,
			SeatRepository seatRepository,
			SnackItemRepository snackItemRepository,
			AdminLogService adminLogService) {
		this.bookingRepository = bookingRepository;
		this.bookingSeatRepository = bookingSeatRepository;
		this.bookingSnackRepository = bookingSnackRepository;
		this.paymentRepository = paymentRepository;
		this.showtimeRepository = showtimeRepository;
		this.seatRepository = seatRepository;
		this.snackItemRepository = snackItemRepository;
		this.adminLogService = adminLogService;
	}

	@Transactional
	public BookingDto createBooking(User user, CreateBookingRequest req) {
		if (user.getStatus() == UserStatus.SUSPENDED) {
			throw AppException.forbidden("Suspended users cannot create bookings");
		}
		Showtime showtime = showtimeRepository.findByIdWithDetails(req.showtimeId())
				.orElseThrow(() -> AppException.notFound("Showtime not found"));

		LocalDateTime showDateTime = LocalDateTime.of(showtime.getShowDate(), showtime.getStartTime());
		if (!showDateTime.isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Cannot book a past showtime");
		}

		List<Long> seatIds = req.seatIds();
		Set<Long> uniqueSeatIds = new HashSet<>(seatIds);
		if (uniqueSeatIds.size() != seatIds.size()) {
			throw AppException.badRequest("Duplicate seat IDs in selection");
		}
		if (req.ticketQuantity() != null && !req.ticketQuantity().equals(seatIds.size())) {
			throw AppException.badRequest("Selected seat count must match ticket quantity");
		}

		List<Seat> seats = seatRepository.findAllById(seatIds);
		if (seats.size() != seatIds.size()) {
			throw AppException.notFound("One or more selected seats do not exist");
		}
		Long hallId = showtime.getHall().getId();
		for (Seat seat : seats) {
			if (!seat.getHall().getId().equals(hallId)) {
				throw AppException.badRequest("Seat " + seat.getSeatLabel() + " does not belong to this hall");
			}
			if (bookingSeatRepository.existsByShowtimeIdAndSeatIdAndActiveTrue(showtime.getId(), seat.getId())) {
				throw AppException.conflict("Seat " + seat.getSeatLabel() + " is already booked for this showtime");
			}
		}

		BigDecimal ticketPrice = showtime.getHall().getTicketPrice();
		int ticketQty = seats.size();
		BigDecimal ticketTotal = ticketPrice.multiply(BigDecimal.valueOf(ticketQty));

		Map<Long, Integer> snackCounts = new LinkedHashMap<>();
		if (req.snacks() != null) {
			for (SnackOrderItem item : req.snacks()) {
				snackCounts.merge(item.snackItemId(), item.quantity(), Integer::sum);
			}
		}

		BigDecimal snackTotal = BigDecimal.ZERO;
		List<BookingSnack> snackLines = new ArrayList<>();
		if (!snackCounts.isEmpty()) {
			Map<Long, SnackItem> snackMap = new HashMap<>();
			for (SnackItem s : snackItemRepository.findAllById(snackCounts.keySet())) {
				snackMap.put(s.getId(), s);
			}
			for (Map.Entry<Long, Integer> entry : snackCounts.entrySet()) {
				SnackItem snack = snackMap.get(entry.getKey());
				if (snack == null) {
					throw AppException.notFound("Snack item not found: " + entry.getKey());
				}
				if (!Boolean.TRUE.equals(snack.getActive())) {
					throw AppException.badRequest("Snack item is unavailable: " + snack.getName());
				}
				BigDecimal lineTotal = snack.getPrice().multiply(BigDecimal.valueOf(entry.getValue()));
				snackTotal = snackTotal.add(lineTotal);

				BookingSnack line = new BookingSnack();
				line.setSnackItem(snack);
				line.setItemName(snack.getName() + " (" + snack.getSize() + ")");
				line.setQuantity(entry.getValue());
				line.setUnitPrice(snack.getPrice());
				snackLines.add(line);
			}
		}

		Booking booking = new Booking();
		booking.setUser(user);
		booking.setShowtime(showtime);
		booking.setTicketQuantity(ticketQty);
		booking.setTicketPrice(ticketPrice);
		booking.setTicketTotal(ticketTotal);
		booking.setSnackTotal(snackTotal);
		booking.setTotal(ticketTotal.add(snackTotal));
		booking.setPaymentMethod(req.paymentMethod());
		booking.setStatus(BookingStatus.CONFIRMED);
		Booking savedBooking = bookingRepository.save(booking);

		List<BookingSeat> bookedSeats = new ArrayList<>();
		for (Seat seat : seats) {
			BookingSeat bs = new BookingSeat();
			bs.setBooking(savedBooking);
			bs.setShowtime(showtime);
			bs.setSeat(seat);
			bs.setActive(true);
			bookedSeats.add(bs);
		}
		List<BookingSeat> savedSeats = bookingSeatRepository.saveAll(bookedSeats);

		for (BookingSnack line : snackLines) {
			line.setBooking(savedBooking);
		}
		List<BookingSnack> savedSnacks = snackLines.isEmpty() ? List.of() : bookingSnackRepository.saveAll(snackLines);

		Payment payment = new Payment();
		payment.setBooking(savedBooking);
		payment.setAmount(savedBooking.getTotal());
		payment.setPaymentMethod(req.paymentMethod());
		if (req.paymentMethod() == PaymentMethod.CASH) {
			payment.setStatus(PaymentStatus.PENDING);
			payment.setTransactionReference("CASH-BK" + (1000 + savedBooking.getId()));
		} else {
			payment.setStatus(PaymentStatus.PAID);
			payment.setPaidAt(Instant.now());
			payment.setTransactionReference("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
		}
		Payment savedPayment = paymentRepository.save(payment);

		return BookingDto.from(savedBooking, savedSeats, savedSnacks, savedPayment);
	}

	public List<BookingDto> getMyBookings(User user) {
		return assembleBookings(bookingRepository.findByUserIdWithDetails(user.getId()));
	}

	public List<BookingDto> listAllBookings() {
		return assembleBookings(bookingRepository.findAllWithDetails());
	}

	public BookingDto getBookingById(User requester, Long bookingId) {
		Booking booking = bookingRepository.findByIdWithDetails(bookingId)
				.orElseThrow(() -> AppException.notFound("Booking not found"));
		ensureOwnerOrAdmin(requester, booking.getUser().getId());
		return assembleSingle(booking);
	}

	@Transactional
	public BookingDto cancelBooking(User requester, Long bookingId) {
		Booking booking = bookingRepository.findByIdWithDetails(bookingId)
				.orElseThrow(() -> AppException.notFound("Booking not found"));
		ensureOwnerOrAdmin(requester, booking.getUser().getId());

		if (booking.getStatus() == BookingStatus.CANCELLED) {
			throw AppException.conflict("Booking is already cancelled");
		}
		LocalDateTime showDateTime = LocalDateTime.of(
				booking.getShowtime().getShowDate(), booking.getShowtime().getStartTime());
		if (requester.getRole() != Role.ADMIN && !showDateTime.isAfter(LocalDateTime.now())) {
			throw AppException.badRequest("Cannot cancel a booking after the showtime has started");
		}
		return applyCancellation(booking);
	}

	@Transactional
	public BookingDto updateBookingStatus(User admin, Long bookingId, BookingStatus status) {
		Booking booking = bookingRepository.findByIdWithDetails(bookingId)
				.orElseThrow(() -> AppException.notFound("Booking not found"));
		if (booking.getStatus() == status) {
			return assembleSingle(booking);
		}
		BookingDto dto;
		if (status == BookingStatus.CANCELLED) {
			dto = applyCancellation(booking);
		} else {
			List<BookingSeat> seats = bookingSeatRepository.findByBookingIdWithSeat(bookingId);
			for (BookingSeat bs : seats) {
				if (bookingSeatRepository.existsByShowtimeIdAndSeatIdAndActiveTrue(
						booking.getShowtime().getId(), bs.getSeat().getId())) {
					throw AppException.conflict("Cannot reactivate booking: seat "
							+ bs.getSeat().getSeatLabel() + " was booked by another customer");
				}
				bs.setActive(true);
			}
			bookingSeatRepository.saveAll(seats);
			booking.setStatus(BookingStatus.CONFIRMED);
			bookingRepository.save(booking);
			dto = assembleSingle(booking);
		}
		adminLogService.log(admin, "UPDATE_BOOKING_STATUS",
				"Updated booking BK" + (1000 + bookingId) + " status to " + status);
		return dto;
	}

	@Transactional
	public PaymentDto processPayment(User requester, CreatePaymentRequest req) {
		Booking booking = bookingRepository.findByIdWithDetails(req.bookingId())
				.orElseThrow(() -> AppException.notFound("Booking not found"));
		ensureOwnerOrAdmin(requester, booking.getUser().getId());

		if (booking.getStatus() == BookingStatus.CANCELLED) {
			throw AppException.badRequest("Cannot pay for a cancelled booking");
		}
		Payment payment = paymentRepository.findByBookingId(booking.getId())
				.orElseThrow(() -> AppException.notFound("Payment record not found"));

		if (payment.getStatus() == PaymentStatus.PAID) {
			throw AppException.conflict("Payment has already been completed");
		}

		if (req.paymentMethod() != null) {
			payment.setPaymentMethod(req.paymentMethod());
			booking.setPaymentMethod(req.paymentMethod());
			bookingRepository.save(booking);
		}

		boolean success = req.simulateSuccess() == null || req.simulateSuccess();
		if (success) {
			payment.setStatus(PaymentStatus.PAID);
			payment.setPaidAt(Instant.now());
			String ref = (req.transactionReference() != null && !req.transactionReference().isBlank())
					? req.transactionReference().trim()
					: "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
			payment.setTransactionReference(ref);
		} else {
			payment.setStatus(PaymentStatus.FAILED);
		}
		Payment saved = paymentRepository.save(payment);
		return PaymentDto.from(saved);
	}

	public PaymentDto getPaymentById(User requester, Long paymentId) {
		Payment payment = paymentRepository.findByIdWithBooking(paymentId)
				.orElseThrow(() -> AppException.notFound("Payment not found"));
		ensureOwnerOrAdmin(requester, payment.getBooking().getUser().getId());
		return PaymentDto.from(payment);
	}

	public List<PaymentDto> listAllPayments() {
		return paymentRepository.findAllWithBooking().stream()
				.map(PaymentDto::from)
				.toList();
	}

	@Transactional
	public PaymentDto updatePaymentStatus(User admin, Long paymentId, UpdatePaymentStatusRequest req) {
		Payment payment = paymentRepository.findByIdWithBooking(paymentId)
				.orElseThrow(() -> AppException.notFound("Payment not found"));

		payment.setStatus(req.status());
		if (req.status() == PaymentStatus.PAID && payment.getPaidAt() == null) {
			payment.setPaidAt(Instant.now());
		}
		if (req.transactionReference() != null && !req.transactionReference().isBlank()) {
			payment.setTransactionReference(req.transactionReference().trim());
		}
		Payment saved = paymentRepository.save(payment);
		adminLogService.log(admin, "UPDATE_PAYMENT_STATUS",
				"Updated payment #" + paymentId + " status to " + req.status());
		return PaymentDto.from(saved);
	}

	public List<BookingDto> assembleBookings(List<Booking> list) {
		if (list.isEmpty()) {
			return List.of();
		}
		List<Long> ids = list.stream().map(Booking::getId).toList();
		Map<Long, List<BookingSeat>> seatMap = new HashMap<>();
		for (BookingSeat bs : bookingSeatRepository.findByBookingIdInWithSeat(ids)) {
			seatMap.computeIfAbsent(bs.getBooking().getId(), k -> new ArrayList<>()).add(bs);
		}
		Map<Long, List<BookingSnack>> snackMap = new HashMap<>();
		for (BookingSnack bs : bookingSnackRepository.findByBookingIdIn(ids)) {
			snackMap.computeIfAbsent(bs.getBooking().getId(), k -> new ArrayList<>()).add(bs);
		}
		Map<Long, Payment> paymentMap = new HashMap<>();
		for (Payment p : paymentRepository.findByBookingIdIn(ids)) {
			paymentMap.put(p.getBooking().getId(), p);
		}
		return list.stream()
				.map(b -> BookingDto.from(
						b,
						seatMap.getOrDefault(b.getId(), List.of()),
						snackMap.getOrDefault(b.getId(), List.of()),
						paymentMap.get(b.getId())))
				.toList();
	}

	private BookingDto applyCancellation(Booking booking) {
		booking.setStatus(BookingStatus.CANCELLED);
		bookingRepository.save(booking);

		List<BookingSeat> seats = bookingSeatRepository.findByBookingIdWithSeat(booking.getId());
		for (BookingSeat bs : seats) {
			bs.setActive(false);
		}
		bookingSeatRepository.saveAll(seats);

		paymentRepository.findByBookingId(booking.getId()).ifPresent(p -> {
			if (p.getStatus() == PaymentStatus.PAID) {
				p.setStatus(PaymentStatus.REFUNDED);
				paymentRepository.save(p);
			}
		});
		return assembleSingle(booking);
	}

	private BookingDto assembleSingle(Booking booking) {
		List<BookingSeat> seats = bookingSeatRepository.findByBookingIdWithSeat(booking.getId());
		List<BookingSnack> snacks = bookingSnackRepository.findByBookingId(booking.getId());
		Payment payment = paymentRepository.findByBookingId(booking.getId()).orElse(null);
		return BookingDto.from(booking, seats, snacks, payment);
	}

	private void ensureOwnerOrAdmin(User requester, Long ownerId) {
		if (!requester.getId().equals(ownerId) && requester.getRole() != Role.ADMIN) {
			throw AppException.forbidden("You do not have permission to access this resource");
		}
	}
}
