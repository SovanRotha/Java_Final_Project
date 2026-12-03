package com.cinema.booking.config;

import java.io.IOException;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/**
 * Serves the separate Admin (/admin) and Customer (/customer) SPAs from the same host and port.
 */
@Configuration
public class PortalConfig implements WebMvcConfigurer {

	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		registry.addResourceHandler("/admin/**")
				.addResourceLocations("classpath:/static/admin/")
				.resourceChain(true)
				.addResolver(new SpaResourceResolver("static/admin/index.html"));

		registry.addResourceHandler("/customer/**")
				.addResourceLocations("classpath:/static/customer/")
				.resourceChain(true)
				.addResolver(new SpaResourceResolver("static/customer/index.html"));
	}

	private static class SpaResourceResolver extends PathResourceResolver {

		private final String fallbackPath;

		SpaResourceResolver(String fallbackPath) {
			this.fallbackPath = fallbackPath;
		}

		@Override
		protected Resource getResource(String resourcePath, Resource location) throws IOException {
			if (!resourcePath.isEmpty()) {
				Resource requested = location.createRelative(resourcePath);
				if (requested.exists() && requested.isReadable()) {
					return requested;
				}
				if (resourcePath.contains(".")) {
					return null;
				}
			}
			Resource index = new ClassPathResource(fallbackPath);
			return index.exists() ? index : null;
		}
	}
}
