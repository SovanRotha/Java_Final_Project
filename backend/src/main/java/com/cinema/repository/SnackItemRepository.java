package com.cinema.repository;

import com.cinema.entity.SnackItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnackItemRepository extends JpaRepository<SnackItem, Long> {
	List<SnackItem> findByActiveTrueOrderByCategoryAscNameAsc();
	List<SnackItem> findAllByOrderByCategoryAscNameAsc();
}
