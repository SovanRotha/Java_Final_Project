package com.cinema.repository;

import com.cinema.entity.AdminLog;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AdminLogRepository extends JpaRepository<AdminLog, Long> {

	@Query("SELECT l FROM AdminLog l JOIN FETCH l.admin ORDER BY l.createdAt DESC")
	List<AdminLog> findAllWithAdmin();

	@Query("SELECT l FROM AdminLog l JOIN FETCH l.admin WHERE l.id = :id")
	Optional<AdminLog> findByIdWithAdmin(@Param("id") Long id);
}
