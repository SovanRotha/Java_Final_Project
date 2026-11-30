package com.cinema.repository;

import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovieRepository extends JpaRepository<Movie, Long> {
	List<Movie> findAllByOrderByCreatedAtDesc();
	List<Movie> findByStatusOrderByReleaseDateDesc(MovieStatus status);
	List<Movie> findByTitleContainingIgnoreCaseOrderByCreatedAtDesc(String title);
	List<Movie> findByStatusAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(MovieStatus status, String title);
	long countByStatus(MovieStatus status);
}
