package com.cinema.repository;

import com.cinema.entity.BookingSeat;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

	@Query("SELECT bs FROM BookingSeat bs JOIN FETCH bs.seat WHERE bs.booking.id = :bookingId ORDER BY bs.seat.rowLabel ASC, bs.seat.seatNumber ASC")
	List<BookingSeat> findByBookingIdWithSeat(@Param("bookingId") Long bookingId);

	@Query("SELECT bs FROM BookingSeat bs JOIN FETCH bs.seat WHERE bs.booking.id IN :bookingIds")
	List<BookingSeat> findByBookingIdInWithSeat(@Param("bookingIds") List<Long> bookingIds);

	@Query("SELECT bs.seat.id FROM BookingSeat bs WHERE bs.showtime.id = :showtimeId AND bs.active = true")
	List<Long> findActiveSeatIdsByShowtimeId(@Param("showtimeId") Long showtimeId);

	boolean existsByShowtimeIdAndSeatIdAndActiveTrue(Long showtimeId, Long seatId);
	boolean existsBySeatId(Long seatId);
}
