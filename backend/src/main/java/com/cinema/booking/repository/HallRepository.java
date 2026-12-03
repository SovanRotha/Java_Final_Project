package com.cinema.booking.repository;

import com.cinema.booking.entity.Hall;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HallRepository extends JpaRepository<Hall, Long> {
	@Query("SELECT h FROM Hall h JOIN FETCH h.cinema ORDER BY h.cinema.name ASC, h.name ASC")
	List<Hall> findAllWithCinema();

	@Query("SELECT h FROM Hall h JOIN FETCH h.cinema WHERE h.id = :id")
	Optional<Hall> findByIdWithCinema(@Param("id") Long id);

	@Query("SELECT h FROM Hall h JOIN FETCH h.cinema WHERE h.cinema.id = :cinemaId ORDER BY h.name ASC")
	List<Hall> findByCinemaIdOrderByNameAsc(@Param("cinemaId") Long cinemaId);

	boolean existsByCinemaIdAndNameIgnoreCase(Long cinemaId, String name);
	boolean existsByCinemaId(Long cinemaId);
}
