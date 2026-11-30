package com.cinema.service;

import com.cinema.dto.DashboardDtos.AdminLogDto;
import com.cinema.entity.AdminLog;
import com.cinema.entity.User;
import com.cinema.exception.AppException;
import com.cinema.repository.AdminLogRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminLogService {

	private final AdminLogRepository adminLogRepository;

	public AdminLogService(AdminLogRepository adminLogRepository) {
		this.adminLogRepository = adminLogRepository;
	}

	@Transactional
	public void log(User admin, String action, String description) {
		if (admin == null) {
			return;
		}
		AdminLog entry = new AdminLog();
		entry.setAdmin(admin);
		entry.setAction(action);
		entry.setDescription(description);
		adminLogRepository.save(entry);
	}

	public List<AdminLogDto> listAll() {
		return adminLogRepository.findAllWithAdmin().stream()
				.map(AdminLogDto::from)
				.toList();
	}

	public AdminLogDto getById(Long id) {
		AdminLog log = adminLogRepository.findByIdWithAdmin(id)
				.orElseThrow(() -> AppException.notFound("Admin log not found"));
		return AdminLogDto.from(log);
	}
}
