package com.cinema.booking.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum HallType {
	TWO_D("2D"),
	THREE_D("3D"),
	VIP("VIP");

	private final String code;

	HallType(String code) {
		this.code = code;
	}

	@JsonValue
	public String getCode() {
		return code;
	}

	/**
	 * Returns default ticket price for each hall type using a simple switch.
	 */
	public double getDefaultPrice() {
		switch (this) {
			case THREE_D:
				return 7.00;
			case VIP:
				return 12.00;
			case TWO_D:
			default:
				return 5.00;
		}
	}

	@JsonCreator
	public static HallType fromValue(String value) {
		if (value == null) {
			return null;
		}
		String clean = value.trim().toUpperCase();
		for (HallType type : values()) {
			if (type.code.equals(clean) || type.name().equals(clean)) {
				return type;
			}
		}
		throw new IllegalArgumentException("Hall type must be 2D, 3D, or VIP");
	}
}
