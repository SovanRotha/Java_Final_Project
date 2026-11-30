package com.cinema.repository;

import com.cinema.entity.Booking;
import com.cinema.entity.BookingStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

	@Query("SELECT b FROM Booking b JOIN FETCH b.user JOIN FETCH b.showtime st JOIN FETCH st.movie JOIN FETCH st.hall h JOIN FETCH h.cinema ORDER BY b.createdAt DESC")
	List<Booking> findAllWithDetails();

	@Query("SELECT b FROM Booking b JOIN FETCH b.user JOIN FETCH b.showtime st JOIN FETCH st.movie JOIN FETCH st.hall h JOIN FETCH h.cinema WHERE b.user.id = :userId ORDER BY b.createdAt DESC")
	List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

	@Query("SELECT b FROM Booking b JOIN FETCH b.user JOIN FETCH b.showtime st JOIN FETCH st.movie JOIN FETCH st.hall h JOIN FETCH h.cinema WHERE b.id = :id")
	Optional<Booking> findByIdWithDetails(@Param("id") Long id);

	long countByStatus(BookingStatus status);
	boolean existsByShowtimeId(Long showtimeId);
}
