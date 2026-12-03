package com.cinema.booking.repository;

import com.cinema.booking.entity.BookingSeat;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

	@Query("SELECT bs.seat.id FROM BookingSeat bs WHERE bs.showtime.id = :showtimeId")
	List<Long> findBookedSeatIdsByShowtimeId(@Param("showtimeId") Long showtimeId);

	boolean existsByShowtimeIdAndSeatId(Long showtimeId, Long seatId);

	void deleteByBookingId(Long bookingId);
}
