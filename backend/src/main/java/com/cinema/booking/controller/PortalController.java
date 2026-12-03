package com.cinema.booking.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PortalController {

	@GetMapping("/")
	public String root() {
		return "redirect:/customer/";
	}

	@GetMapping("/admin")
	public String adminRedirect() {
		return "redirect:/admin/";
	}

	@GetMapping("/admin/")
	public String adminIndex() {
		return "forward:/admin/index.html";
	}

	@GetMapping("/customer")
	public String customerRedirect() {
		return "redirect:/customer/";
	}

	@GetMapping("/customer/")
	public String customerIndex() {
		return "forward:/customer/index.html";
	}
}
