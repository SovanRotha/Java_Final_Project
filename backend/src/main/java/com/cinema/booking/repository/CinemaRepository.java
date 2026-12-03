package com.cinema.booking.repository;

import com.cinema.booking.entity.Cinema;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CinemaRepository extends JpaRepository<Cinema, Long> {
	boolean existsByNameIgnoreCase(String name);
	List<Cinema> findAllByOrderByNameAsc();
}
