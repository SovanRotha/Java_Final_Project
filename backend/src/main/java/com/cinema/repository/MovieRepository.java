package com.cinema.repository;

import com.cinema.entity.Movie;
import com.cinema.entity.MovieStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovieRepository extends JpaRepository<Movie, Long> {
	List<Movie> findAllByOrderByIdDesc();
	List<Movie> findByStatusOrderByIdDesc(MovieStatus status);
	List<Movie> findByTitleContainingIgnoreCaseOrderByIdDesc(String title);
}
