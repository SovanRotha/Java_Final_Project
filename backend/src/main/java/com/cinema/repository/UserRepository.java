package com.cinema.repository;

import com.cinema.entity.Role;
import com.cinema.entity.User;
import com.cinema.entity.UserStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
	Optional<User> findByEmailIgnoreCase(String email);
	boolean existsByEmailIgnoreCase(String email);
	long countByRole(Role role);
	List<User> findAllByOrderByCreatedAtDesc();
	List<User> findByRoleAndStatusOrderByCreatedAtDesc(Role role, UserStatus status);
}
