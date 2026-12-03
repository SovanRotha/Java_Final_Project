package com.cinema.booking.config;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Allows the separate Admin and Customer frontends to call /api/** during development.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

	private final String[] allowedOrigins;

	public CorsConfig(@Value("${app.cors.allowed-origins}") String origins) {
		String combined = origins + ",https://*.trycloudflare.com";
		String[] parts = combined.split(",");
		List<String> cleanList = new ArrayList<>();

		for (int i = 0; i < parts.length; i++) {
			String item = parts[i].trim();
			if (!item.isEmpty()) {
				cleanList.add(item);
			}
		}

		this.allowedOrigins = new String[cleanList.size()];
		for (int i = 0; i < cleanList.size(); i++) {
			this.allowedOrigins[i] = cleanList.get(i);
		}
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/api/**")
				.allowedOriginPatterns(allowedOrigins)
				.allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
				.allowedHeaders("Content-Type", "X-User-Id")
				.maxAge(3600);
	}
}
