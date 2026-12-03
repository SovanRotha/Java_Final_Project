package com.cinema.booking.repository;

import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
	Optional<User> findByEmailIgnoreCase(String email);
	boolean existsByEmailIgnoreCase(String email);
	long countByRole(Role role);
	List<User> findByRoleOrderByCreatedAtDesc(Role role);
}
