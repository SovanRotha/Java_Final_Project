package com.cinema.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import org.hibernate.annotations.Check;

@Entity
@Table(
		name = "snack_items",
		indexes = {
			@Index(name = "idx_snack_items_active", columnList = "active"),
			@Index(name = "idx_snack_items_category", columnList = "category")
		}
)
@Check(constraints = "price > 0")
public class SnackItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String name;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private SnackCategory category;

	@Column(nullable = false, length = 20)
	private String size;

	@Column(nullable = false, precision = 6, scale = 2)
	private BigDecimal price;

	@Column(nullable = false)
	private Boolean active = true;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }

	public String getName() { return name; }
	public void setName(String name) { this.name = name; }

	public SnackCategory getCategory() { return category; }
	public void setCategory(SnackCategory category) { this.category = category; }

	public String getSize() { return size; }
	public void setSize(String size) { this.size = size; }

	public BigDecimal getPrice() { return price; }
	public void setPrice(BigDecimal price) { this.price = price; }

	public Boolean getActive() { return active; }
	public void setActive(Boolean active) { this.active = active; }
}
