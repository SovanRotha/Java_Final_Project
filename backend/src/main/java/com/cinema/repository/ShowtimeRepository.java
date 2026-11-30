package com.cinema.repository;

import com.cinema.entity.Showtime;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {

	@Query("SELECT s FROM Showtime s JOIN FETCH s.movie JOIN FETCH s.hall h JOIN FETCH h.cinema ORDER BY s.showDate ASC, s.startTime ASC")
	List<Showtime> findAllWithDetails();

	@Query("SELECT s FROM Showtime s JOIN FETCH s.movie JOIN FETCH s.hall h JOIN FETCH h.cinema WHERE s.id = :id")
	Optional<Showtime> findByIdWithDetails(@Param("id") Long id);

	@Query("SELECT s FROM Showtime s JOIN FETCH s.movie m JOIN FETCH s.hall h JOIN FETCH h.cinema WHERE m.id = :movieId ORDER BY s.showDate ASC, s.startTime ASC")
	List<Showtime> findByMovieIdWithDetails(@Param("movieId") Long movieId);

	@Query("SELECT s FROM Showtime s JOIN FETCH s.movie WHERE s.hall.id = :hallId AND s.showDate = :showDate ORDER BY s.startTime ASC")
	List<Showtime> findByHallIdAndShowDateWithMovie(@Param("hallId") Long hallId, @Param("showDate") LocalDate showDate);

	boolean existsByMovieId(Long movieId);
	boolean existsByHallId(Long hallId);
}
