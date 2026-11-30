package com.cinema.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum HallType {
	TWO_D("2D"),
	THREE_D("3D"),
	IMAX("IMAX"),
	SCREENX("SCREENX"),
	VIP("VIP");

	private final String code;

	HallType(String code) {
		this.code = code;
	}

	@JsonValue
	public String getCode() {
		return code;
	}

	@JsonCreator
	public static HallType fromValue(String value) {
		if (value == null) {
			return null;
		}
		String normalized = value.trim().toUpperCase();
		for (HallType type : values()) {
			if (type.code.equals(normalized) || type.name().equals(normalized)) {
				return type;
			}
		}
		throw new IllegalArgumentException("Unsupported hall type: " + value);
	}
}
