package com.cinema.booking.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Persists HallType using its display code ("2D", "3D", "IMAX", "SCREENX", "VIP").
 */
@Converter(autoApply = true)
public class HallTypeConverter implements AttributeConverter<HallType, String> {

	@Override
	public String convertToDatabaseColumn(HallType attribute) {
		return attribute == null ? null : attribute.getCode();
	}

	@Override
	public HallType convertToEntityAttribute(String dbData) {
		return dbData == null ? null : HallType.fromValue(dbData);
	}
}
