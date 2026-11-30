package com.cinema.repository;

import com.cinema.entity.BookingSnack;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingSnackRepository extends JpaRepository<BookingSnack, Long> {
	List<BookingSnack> findByBookingId(Long bookingId);
	List<BookingSnack> findByBookingIdIn(List<Long> bookingIds);
	boolean existsBySnackItemId(Long snackItemId);
}
