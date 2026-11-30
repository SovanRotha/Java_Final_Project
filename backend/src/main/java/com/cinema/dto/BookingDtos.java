package com.cinema.dto;

import com.cinema.dto.CatalogDtos.ShowtimeDto;
import com.cinema.entity.Booking;
import com.cinema.entity.BookingSeat;
import com.cinema.entity.BookingSnack;
import com.cinema.entity.BookingStatus;
import com.cinema.entity.Payment;
import com.cinema.entity.PaymentMethod;
import com.cinema.entity.PaymentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class BookingDtos {

	private BookingDtos() {}

	public record SnackOrderItem(
			@NotNull(message = "Snack item ID is required")
			Long snackItemId,
			@NotNull(message = "Quantity is required")
			@Positive(message = "Snack quantity must be positive")
			Integer quantity) {}

	public record CreateBookingRequest(
			@NotNull(message = "Showtime ID is required")
			Long showtimeId,
			@Positive(message = "Ticket quantity must be positive")
			Integer ticketQuantity,
			@NotEmpty(message = "At least one seat must be selected")
			List<Long> seatIds,
			@Valid
			List<SnackOrderItem> snacks,
			@NotNull(message = "Payment method is required")
			PaymentMethod paymentMethod) {}

	public record UpdateBookingStatusRequest(
			@NotNull(message = "Booking status is required")
			BookingStatus status) {}

	public record CreatePaymentRequest(
			@NotNull(message = "Booking ID is required")
			Long bookingId,
			PaymentMethod paymentMethod,
			String transactionReference,
			Boolean simulateSuccess) {}

	public record UpdatePaymentStatusRequest(
			@NotNull(message = "Payment status is required")
			PaymentStatus status,
			String transactionReference) {}

	public record BookingSeatDto(Long seatId, String seatLabel, String rowLabel, Integer seatNumber, boolean active) {
		public static BookingSeatDto from(BookingSeat bs) {
			return new BookingSeatDto(
					bs.getSeat().getId(),
					bs.getSeat().getSeatLabel(),
					bs.getSeat().getRowLabel(),
					bs.getSeat().getSeatNumber(),
					Boolean.TRUE.equals(bs.getActive()));
		}
	}

	public record BookingSnackDto(
			Long id,
			Long snackItemId,
			String itemName,
			Integer quantity,
			BigDecimal unitPrice,
			BigDecimal lineTotal) {

		public static BookingSnackDto from(BookingSnack bs) {
			BigDecimal line = bs.getUnitPrice().multiply(BigDecimal.valueOf(bs.getQuantity()));
			return new BookingSnackDto(
					bs.getId(), bs.getSnackItem().getId(), bs.getItemName(),
					bs.getQuantity(), bs.getUnitPrice(), line);
		}
	}

	public record PaymentDto(
			Long id,
			Long bookingId,
			String bookingCode,
			String customerName,
			String customerEmail,
			String movieTitle,
			BigDecimal amount,
			PaymentMethod paymentMethod,
			PaymentStatus status,
			String transactionReference,
			Instant paidAt,
			Instant createdAt) {

		public static PaymentDto from(Payment p) {
			Booking b = p.getBooking();
			return new PaymentDto(
					p.getId(),
					b.getId(),
					"BK" + (1000 + b.getId()),
					b.getUser().getName(),
					b.getUser().getEmail(),
					b.getShowtime().getMovie().getTitle(),
					p.getAmount(),
					p.getPaymentMethod(),
					p.getStatus(),
					p.getTransactionReference(),
					p.getPaidAt(),
					p.getCreatedAt());
		}
	}

	public record BookingDto(
			Long id,
			String bookingCode,
			Long userId,
			String userName,
			String userEmail,
			ShowtimeDto showtime,
			Integer ticketQuantity,
			BigDecimal ticketPrice,
			BigDecimal ticketTotal,
			BigDecimal snackTotal,
			BigDecimal total,
			PaymentMethod paymentMethod,
			BookingStatus status,
			List<BookingSeatDto> seats,
			List<BookingSnackDto> snacks,
			PaymentDto payment,
			Instant createdAt) {

		public static BookingDto from(
				Booking b, List<BookingSeat> seats, List<BookingSnack> snacks, Payment payment) {
			return new BookingDto(
					b.getId(),
					"BK" + (1000 + b.getId()),
					b.getUser().getId(),
					b.getUser().getName(),
					b.getUser().getEmail(),
					ShowtimeDto.from(b.getShowtime()),
					b.getTicketQuantity(),
					b.getTicketPrice(),
					b.getTicketTotal(),
					b.getSnackTotal(),
					b.getTotal(),
					b.getPaymentMethod(),
					b.getStatus(),
					seats.stream().map(BookingSeatDto::from).toList(),
					snacks.stream().map(BookingSnackDto::from).toList(),
					payment != null ? PaymentDto.from(payment) : null,
					b.getCreatedAt());
		}
	}
}
