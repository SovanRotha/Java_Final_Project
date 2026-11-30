package com.cinema.repository;

import com.cinema.entity.Seat;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SeatRepository extends JpaRepository<Seat, Long> {
	@Query("SELECT s FROM Seat s JOIN FETCH s.hall h JOIN FETCH h.cinema WHERE h.id = :hallId ORDER BY s.rowLabel ASC, s.seatNumber ASC")
	List<Seat> findByHallIdOrderByRowLabelAscSeatNumberAsc(@Param("hallId") Long hallId);

	@Query("SELECT s FROM Seat s JOIN FETCH s.hall WHERE s.id = :id")
	Optional<Seat> findByIdWithHall(@Param("id") Long id);

	boolean existsByHallIdAndSeatLabelIgnoreCase(Long hallId, String seatLabel);
	boolean existsByHallIdAndRowLabelIgnoreCaseAndSeatNumber(Long hallId, String rowLabel, Integer seatNumber);
	boolean existsByHallId(Long hallId);
	long countByHallId(Long hallId);
}
