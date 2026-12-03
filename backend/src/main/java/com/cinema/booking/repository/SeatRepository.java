package com.cinema.booking.repository;

import com.cinema.booking.entity.Seat;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SeatRepository extends JpaRepository<Seat, Long> {
	List<Seat> findByHallIdOrderByIdAsc(Long hallId);
	boolean existsByHallId(Long hallId);
}
