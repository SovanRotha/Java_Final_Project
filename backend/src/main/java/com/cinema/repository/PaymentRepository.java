package com.cinema.repository;

import com.cinema.entity.Payment;
import com.cinema.entity.PaymentStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

	@Query("SELECT p FROM Payment p JOIN FETCH p.booking b JOIN FETCH b.user JOIN FETCH b.showtime st JOIN FETCH st.movie ORDER BY p.createdAt DESC")
	List<Payment> findAllWithBooking();

	@Query("SELECT p FROM Payment p JOIN FETCH p.booking b JOIN FETCH b.user JOIN FETCH b.showtime st JOIN FETCH st.movie WHERE p.id = :id")
	Optional<Payment> findByIdWithBooking(@Param("id") Long id);

	Optional<Payment> findByBookingId(Long bookingId);
	List<Payment> findByBookingIdIn(List<Long> bookingIds);

	long countByStatus(PaymentStatus status);
	List<Payment> findByStatusOrderByPaidAtDesc(PaymentStatus status);
}
