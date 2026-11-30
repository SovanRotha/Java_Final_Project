package com.cinema.repository;

import com.cinema.entity.UserSession;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserSessionRepository extends JpaRepository<UserSession, Long> {
	@Query("SELECT s FROM UserSession s JOIN FETCH s.user WHERE s.token = :token")
	Optional<UserSession> findByTokenWithUser(@Param("token") String token);
	void deleteByToken(String token);
	void deleteByUserId(Long userId);
	void deleteByExpiresAtBefore(Instant now);
}
