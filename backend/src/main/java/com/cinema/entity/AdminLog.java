package com.cinema.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(
		name = "admin_logs",
		indexes = {
			@Index(name = "idx_admin_logs_admin_id", columnList = "admin_id"),
			@Index(name = "idx_admin_logs_created_at", columnList = "created_at")
		}
)
public class AdminLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "admin_id", nullable = false)
	private User admin;

	@Column(nullable = false, length = 100)
	private String action;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@PrePersist
	void onCreate() {
		if (createdAt == null) {
			createdAt = Instant.now();
		}
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public User getAdmin() { return admin; }
	public void setAdmin(User admin) { this.admin = admin; }

	public String getAction() { return action; }
	public void setAction(String action) { this.action = action; }

	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }

	public Instant getCreatedAt() { return createdAt; }
	public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
