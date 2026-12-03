package com.cinema.booking.repository;

import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.MovieStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovieRepository extends JpaRepository<Movie, Long> {
	List<Movie> findAllByOrderByIdDesc();
	List<Movie> findByStatusOrderByIdDesc(MovieStatus status);
	List<Movie> findByTitleContainingIgnoreCaseOrderByIdDesc(String title);
}
