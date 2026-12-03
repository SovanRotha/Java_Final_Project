package com.cinema.booking.service;

import com.cinema.booking.dto.CinemaDtos.BookingDto;
import com.cinema.booking.entity.Movie;
import com.cinema.booking.entity.MovieStatus;
import com.cinema.booking.entity.Role;
import com.cinema.booking.entity.User;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import org.springframework.stereotype.Service;

/**
 * Beginner-friendly Java File I/O class (Chapters 6, 7, and 12).
 *
 * Uses only concepts taught in class:
 * - Variables, if/else, for and while loops, custom methods (Chapters 2, 3, 5, 6)
 * - 1D arrays and passing arrays to methods (Chapter 7)
 * - File, Scanner(new File(...)), PrintWriter(new FileWriter(...)), try-catch (Chapter 12)
 */
@Service
public class FileStorageService {

	private static final String USERS_HEADER = "ID,Name,Email,PasswordHash,Role";
	private static final String MOVIES_HEADER = "ID,Title,Genre,DurationMin,ReleaseDate,Status,PosterUrl,Description";
	private static final String BOOKINGS_HEADER =
			"BookingID,Customer,Movie,Cinema,Date,Showtime,Hall,Seats,Quantity,TicketPrice,TotalPrice,Status";

	public static final int MAX_RECORDS = 1000;

	// Chapter 7: Parallel 1D arrays for data/users.csv
	private final long[] userIds = new long[MAX_RECORDS];
	private final String[] userNames = new String[MAX_RECORDS];
	private final String[] userEmails = new String[MAX_RECORDS];
	private final String[] userPasswords = new String[MAX_RECORDS];
	private final String[] userRoles = new String[MAX_RECORDS];
	private int userCount = 0;

	// Chapter 7: Parallel 1D arrays for data/movies.csv
	private final long[] movieIds = new long[MAX_RECORDS];
	private final String[] movieTitles = new String[MAX_RECORDS];
	private final String[] movieGenres = new String[MAX_RECORDS];
	private final int[] movieDurations = new int[MAX_RECORDS];
	private final String[] movieReleaseDates = new String[MAX_RECORDS];
	private final String[] movieStatuses = new String[MAX_RECORDS];
	private final String[] moviePosterUrls = new String[MAX_RECORDS];
	private final String[] movieDescriptions = new String[MAX_RECORDS];
	private int movieCount = 0;

	// Chapter 7: Parallel 1D arrays for data/bookings.csv
	private final String[] bookingCodes = new String[MAX_RECORDS];
	private final String[] bookingCustomers = new String[MAX_RECORDS];
	private final String[] bookingMovies = new String[MAX_RECORDS];
	private final String[] bookingCinemas = new String[MAX_RECORDS];
	private final String[] bookingDates = new String[MAX_RECORDS];
	private final String[] bookingShowtimes = new String[MAX_RECORDS];
	private final String[] bookingHalls = new String[MAX_RECORDS];
	private final String[] bookingSeats = new String[MAX_RECORDS];
	private final int[] bookingQuantities = new int[MAX_RECORDS];
	private final double[] bookingTicketPrices = new double[MAX_RECORDS];
	private final double[] bookingTotalPrices = new double[MAX_RECORDS];
	private final String[] bookingStatuses = new String[MAX_RECORDS];
	private int bookingCount = 0;

	private final String dataFolderPath;
	private final String receiptsFolderPath;
	private final String usersCsvPath;
	private final String moviesCsvPath;
	private final String bookingsCsvPath;

	public FileStorageService() {
		String rootPath = findProjectRootPath();
		this.dataFolderPath = rootPath + "/data";
		this.receiptsFolderPath = rootPath + "/receipts";
		this.usersCsvPath = this.dataFolderPath + "/users.csv";
		this.moviesCsvPath = this.dataFolderPath + "/movies.csv";
		this.bookingsCsvPath = this.dataFolderPath + "/bookings.csv";
	}

	/**
	 * Finds the main project folder so data/ and receipts/ are created in one place.
	 */
	private String findProjectRootPath() {
		File current = new File(System.getProperty("user.dir"));
		if ("backend".equals(current.getName()) && current.getParentFile() != null) {
			return current.getParentFile().getPath();
		}
		return current.getPath();
	}

	/**
	 * Chapter 7 helper: Searches a String array and returns the matching index, or -1 if not found.
	 */
	public static int searchArray(String[] array, int count, String target) {
		if (target == null) {
			return -1;
		}
		for (int i = 0; i < count; i++) {
			if (array[i] != null && array[i].equalsIgnoreCase(target)) {
				return i;
			}
		}
		return -1;
	}

	/**
	 * Creates missing data/ and receipts/ folders and empty CSV files automatically.
	 */
	public void ensureFilesAndFoldersExist() {
		File dataFolder = new File(dataFolderPath);
		if (!dataFolder.exists()) {
			dataFolder.mkdirs();
		}

		File receiptsFolder = new File(receiptsFolderPath);
		if (!receiptsFolder.exists()) {
			receiptsFolder.mkdirs();
		}

		createCsvIfMissing(usersCsvPath, USERS_HEADER);
		createCsvIfMissing(moviesCsvPath, MOVIES_HEADER);
		createCsvIfMissing(bookingsCsvPath, BOOKINGS_HEADER);
	}

	private void createCsvIfMissing(String filePath, String headerLine) {
		File csvFile = new File(filePath);
		if (csvFile.exists() && csvFile.length() > 0) {
			return;
		}
		try {
			PrintWriter writer = new PrintWriter(new FileWriter(filePath, false));
			writer.println(headerLine);
			writer.close();
		} catch (IOException e) {
			System.out.println("Could not create CSV file: " + filePath);
		}
	}

	/**
	 * Loads users.csv, movies.csv, and bookings.csv into arrays when the program starts.
	 */
	public void loadAllCsvIntoArrays() {
		ensureFilesAndFoldersExist();
		loadUsersFromCsv();
		loadMoviesFromCsv();
		loadBookingsFromCsv();
		System.out.println("[FileStorage] Loaded into arrays -> users: " + userCount
				+ ", movies: " + movieCount + ", bookings: " + bookingCount);
	}

	// =========================================================================
	// 1. USERS CSV (data/users.csv)
	// =========================================================================

	public void loadUsersFromCsv() {
		userCount = 0;
		File file = new File(usersCsvPath);
		if (!file.exists()) {
			return;
		}

		try {
			Scanner fileReader = new Scanner(new File(usersCsvPath));
			while (fileReader.hasNextLine()) {
				String line = fileReader.nextLine().trim();
				if (line.isEmpty() || line.startsWith("ID,")) {
					continue;
				}

				String[] parts = line.split(",", -1);
				if (parts.length < 5 || userCount >= MAX_RECORDS) {
					continue;
				}

				String email = parts[2].trim();
				// Check array so we never load duplicate emails
				if (searchArray(userEmails, userCount, email) != -1) {
					continue;
				}

				userIds[userCount] = parseLongValue(parts[0].trim(), userCount + 1);
				userNames[userCount] = parts[1].trim();
				userEmails[userCount] = email;
				userPasswords[userCount] = parts[3].trim();
				userRoles[userCount] = parts[4].trim();
				userCount++;
			}
			fileReader.close();
		} catch (FileNotFoundException e) {
			System.out.println("users.csv file not found.");
		}
	}

	public List<User> getLoadedCustomerEntities() {
		List<User> list = new ArrayList<>();
		for (int i = 0; i < userCount; i++) {
			if ("USER".equalsIgnoreCase(userRoles[i]) && !userEmails[i].isEmpty()) {
				list.add(new User(userNames[i], userEmails[i], userPasswords[i], Role.USER));
			}
		}
		return list;
	}

	public void saveCustomer(User user) {
		if (user == null || user.getRole() != Role.USER) {
			return;
		}
		ensureFilesAndFoldersExist();

		String email = cleanText(user.getEmail()).toLowerCase();
		// Do not duplicate if email is already in userEmails array
		if (searchArray(userEmails, userCount, email) != -1) {
			return;
		}

		long id = userCount + 1;
		if (user.getId() != null) {
			id = user.getId();
		}
		String name = cleanText(user.getName());
		String passwordHash = cleanText(user.getPassword());
		String role = user.getRole().name();

		if (userCount < MAX_RECORDS) {
			userIds[userCount] = id;
			userNames[userCount] = name;
			userEmails[userCount] = email;
			userPasswords[userCount] = passwordHash;
			userRoles[userCount] = role;
			userCount++;
		}

		try {
			PrintWriter writer = new PrintWriter(new FileWriter(usersCsvPath, true));
			writer.println(id + "," + name + "," + email + "," + passwordHash + "," + role);
			writer.close();
		} catch (IOException e) {
			System.out.println("Error writing to users.csv.");
		}
	}

	// =========================================================================
	// 2. MOVIES CSV (data/movies.csv)
	// =========================================================================

	public void loadMoviesFromCsv() {
		movieCount = 0;
		File file = new File(moviesCsvPath);
		if (!file.exists()) {
			return;
		}

		try {
			Scanner fileReader = new Scanner(new File(moviesCsvPath));
			while (fileReader.hasNextLine()) {
				String line = fileReader.nextLine().trim();
				if (line.isEmpty() || line.startsWith("ID,")) {
					continue;
				}

				String[] parts = line.split(",", 8);
				if (parts.length < 8 || movieCount >= MAX_RECORDS) {
					continue;
				}

				String title = parts[1].trim();
				if (searchArray(movieTitles, movieCount, title) != -1) {
					continue;
				}

				movieIds[movieCount] = parseLongValue(parts[0].trim(), movieCount + 1);
				movieTitles[movieCount] = title;
				movieGenres[movieCount] = parts[2].trim();
				movieDurations[movieCount] = parseIntValue(parts[3].trim(), 120);
				movieReleaseDates[movieCount] = parts[4].trim();
				movieStatuses[movieCount] = parts[5].trim();
				moviePosterUrls[movieCount] = parts[6].trim();
				movieDescriptions[movieCount] = parts[7].trim();
				movieCount++;
			}
			fileReader.close();
		} catch (FileNotFoundException e) {
			System.out.println("movies.csv file not found.");
		}
	}

	public List<Movie> getLoadedMovieEntities() {
		List<Movie> list = new ArrayList<>();
		for (int i = 0; i < movieCount; i++) {
			MovieStatus status = MovieStatus.NOW_SHOWING;
			if ("UPCOMING".equalsIgnoreCase(movieStatuses[i])) {
				status = MovieStatus.UPCOMING;
			}
			LocalDate releaseDate = null;
			if (movieReleaseDates[i] != null && !movieReleaseDates[i].isEmpty()) {
				try {
					releaseDate = LocalDate.parse(movieReleaseDates[i]);
				} catch (Exception e) {
					releaseDate = null;
				}
			}
			list.add(new Movie(
					movieTitles[i],
					movieGenres[i],
					movieDescriptions[i],
					movieDurations[i],
					moviePosterUrls[i],
					status,
					releaseDate));
		}
		return list;
	}

	public void saveAllMovies(List<Movie> movies) {
		ensureFilesAndFoldersExist();
		movieCount = 0;

		for (int i = 0; i < movies.size() && movieCount < MAX_RECORDS; i++) {
			Movie m = movies.get(i);
			String title = cleanText(m.getTitle());
			if (searchArray(movieTitles, movieCount, title) != -1) {
				continue;
			}

			long id = movieCount + 1;
			if (m.getId() != null) {
				id = m.getId();
			}
			int duration = 120;
			if (m.getDurationMin() != null) {
				duration = m.getDurationMin();
			}
			String releaseDate = "";
			if (m.getReleaseDate() != null) {
				releaseDate = m.getReleaseDate().toString();
			}
			String status = "NOW_SHOWING";
			if (m.getStatus() != null) {
				status = m.getStatus().name();
			}

			movieIds[movieCount] = id;
			movieTitles[movieCount] = title;
			movieGenres[movieCount] = cleanText(m.getGenre());
			movieDurations[movieCount] = duration;
			movieReleaseDates[movieCount] = releaseDate;
			movieStatuses[movieCount] = status;
			moviePosterUrls[movieCount] = cleanText(m.getPosterUrl());
			movieDescriptions[movieCount] = cleanText(m.getDescription());
			movieCount++;
		}

		try {
			PrintWriter writer = new PrintWriter(new FileWriter(moviesCsvPath, false));
			writer.println(MOVIES_HEADER);
			for (int i = 0; i < movieCount; i++) {
				writer.println(movieIds[i] + ","
						+ movieTitles[i] + ","
						+ movieGenres[i] + ","
						+ movieDurations[i] + ","
						+ movieReleaseDates[i] + ","
						+ movieStatuses[i] + ","
						+ moviePosterUrls[i] + ","
						+ movieDescriptions[i]);
			}
			writer.close();
		} catch (IOException e) {
			System.out.println("Error writing to movies.csv.");
		}
	}

	// =========================================================================
	// 3. BOOKINGS CSV (data/bookings.csv) & 4. RECEIPTS (receipts/BKxxxx.txt)
	// =========================================================================

	public void loadBookingsFromCsv() {
		bookingCount = 0;
		File file = new File(bookingsCsvPath);
		if (!file.exists()) {
			return;
		}

		try {
			Scanner fileReader = new Scanner(new File(bookingsCsvPath));
			while (fileReader.hasNextLine()) {
				String line = fileReader.nextLine().trim();
				if (line.isEmpty() || line.startsWith("BookingID,")) {
					continue;
				}

				String[] parts = line.split(",", -1);
				if (parts.length < 12 || bookingCount >= MAX_RECORDS) {
					continue;
				}

				String code = parts[0].trim();
				if (searchArray(bookingCodes, bookingCount, code) != -1) {
					continue;
				}

				bookingCodes[bookingCount] = code;
				bookingCustomers[bookingCount] = parts[1].trim();
				bookingMovies[bookingCount] = parts[2].trim();
				bookingCinemas[bookingCount] = parts[3].trim();
				bookingDates[bookingCount] = parts[4].trim();
				bookingShowtimes[bookingCount] = parts[5].trim();
				bookingHalls[bookingCount] = parts[6].trim();
				bookingSeats[bookingCount] = parts[7].trim();
				bookingQuantities[bookingCount] = parseIntValue(parts[8].trim(), 1);
				bookingTicketPrices[bookingCount] = parseDoubleValue(parts[9].trim(), 0.0);
				bookingTotalPrices[bookingCount] = parseDoubleValue(parts[10].trim(), 0.0);
				bookingStatuses[bookingCount] = parts[11].trim();
				bookingCount++;
			}
			fileReader.close();
		} catch (FileNotFoundException e) {
			System.out.println("bookings.csv file not found.");
		}
	}

	/**
	 * Appends a confirmed booking to data/bookings.csv and writes receipts/BKxxxx.txt.
	 */
	public void saveConfirmedBooking(BookingDto dto) {
		if (dto == null) {
			return;
		}
		ensureFilesAndFoldersExist();

		String code = cleanText(dto.bookingCode());
		String customer = cleanText(dto.userName());
		String movie = cleanText(dto.movieTitle());
		String cinema = cleanText(dto.cinemaName());
		String date = dto.showDate() != null ? dto.showDate().toString() : "";
		String showtime = dto.startTime() != null ? dto.startTime().toString() : "";
		String hall = dto.hallType() != null ? dto.hallType().getCode() : cleanText(dto.hallName());
		String seatsPipe = convertCommasToPipes(dto.seatLabels());
		int qty = dto.ticketQuantity() != null ? dto.ticketQuantity() : 1;
		double unitPrice = dto.ticketPrice() != null ? dto.ticketPrice() : 0.0;
		double totalPrice = dto.totalPrice() != null ? dto.totalPrice() : 0.0;
		String status = dto.status() != null ? dto.status().name() : "CONFIRMED";

		int existingIndex = searchArray(bookingCodes, bookingCount, code);

		if (existingIndex == -1 && bookingCount < MAX_RECORDS) {
			bookingCodes[bookingCount] = code;
			bookingCustomers[bookingCount] = customer;
			bookingMovies[bookingCount] = movie;
			bookingCinemas[bookingCount] = cinema;
			bookingDates[bookingCount] = date;
			bookingShowtimes[bookingCount] = showtime;
			bookingHalls[bookingCount] = hall;
			bookingSeats[bookingCount] = seatsPipe;
			bookingQuantities[bookingCount] = qty;
			bookingTicketPrices[bookingCount] = unitPrice;
			bookingTotalPrices[bookingCount] = totalPrice;
			bookingStatuses[bookingCount] = status;
			bookingCount++;

			try {
				PrintWriter writer = new PrintWriter(new FileWriter(bookingsCsvPath, true));
				writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%d,%.2f,%.2f,%s%n",
						code, customer, movie, cinema, date, showtime,
						hall, seatsPipe, qty, unitPrice, totalPrice, status);
				writer.close();
			} catch (IOException e) {
				System.out.println("Error appending booking to bookings.csv.");
			}
		} else if (existingIndex != -1 && !bookingStatuses[existingIndex].equalsIgnoreCase(status)) {
			// Update array element without duplicating the record
			bookingStatuses[existingIndex] = status;
			rewriteBookingsCsv();
		}

		generateReceiptTxt(dto);
	}

	/**
	 * Updates status to CANCELLED in bookings.csv (keeping booking history) and updates receipt TXT.
	 */
	public void updateCancelledBooking(BookingDto dto) {
		if (dto == null) {
			return;
		}
		ensureFilesAndFoldersExist();

		int index = searchArray(bookingCodes, bookingCount, dto.bookingCode());
		if (index != -1) {
			bookingStatuses[index] = "CANCELLED";
			rewriteBookingsCsv();
		} else {
			saveConfirmedBooking(dto);
		}
		generateReceiptTxt(dto);
	}

	private void rewriteBookingsCsv() {
		try {
			PrintWriter writer = new PrintWriter(new FileWriter(bookingsCsvPath, false));
			writer.println(BOOKINGS_HEADER);

			for (int i = 0; i < bookingCount; i++) {
				writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%d,%.2f,%.2f,%s%n",
						bookingCodes[i],
						bookingCustomers[i],
						bookingMovies[i],
						bookingCinemas[i],
						bookingDates[i],
						bookingShowtimes[i],
						bookingHalls[i],
						bookingSeats[i],
						bookingQuantities[i],
						bookingTicketPrices[i],
						bookingTotalPrices[i],
						bookingStatuses[i]);
			}
			writer.close();
		} catch (IOException e) {
			System.out.println("Error rewriting bookings.csv.");
		}
	}

	/**
	 * Writes receipts/BKxxxx.txt using PrintWriter + FileWriter + try-catch.
	 */
	public void generateReceiptTxt(BookingDto dto) {
		ensureFilesAndFoldersExist();
		String receiptPath = receiptsFolderPath + "/" + dto.bookingCode() + ".txt";

		try {
			PrintWriter writer = new PrintWriter(new FileWriter(receiptPath, false));
			String hallText = dto.hallName();
			if (dto.hallType() != null) {
				hallText = dto.hallName() + " (" + dto.hallType().getCode() + ")";
			}

			writer.println("========================================");
			writer.println("         CINEMA BOOKING RECEIPT");
			writer.println("========================================");
			writer.println("Booking ID       : " + dto.bookingCode());
			writer.println("Customer Name    : " + dto.userName());
			writer.println("Customer Email   : " + dto.userEmail());
			writer.println("----------------------------------------");
			writer.println("Movie            : " + dto.movieTitle());
			writer.println("Cinema Location  : " + dto.cinemaName());
			writer.println("Date             : " + dto.showDate());
			writer.println("Showtime         : " + dto.startTime());
			writer.println("Hall             : " + hallText);
			writer.println("Selected Seats   : " + dto.seatLabels());
			writer.println("----------------------------------------");
			writer.println("Ticket Quantity  : " + dto.ticketQuantity());
			writer.printf("Ticket Price     : $%.2f%n", dto.ticketPrice());
			writer.printf("Total Price      : $%.2f%n", dto.totalPrice());
			writer.println("Booking Status   : " + dto.status());
			writer.println("========================================");
			writer.close();
		} catch (IOException e) {
			System.out.println("Error writing receipt file: " + receiptPath);
		}
	}

	/**
	 * Reads receipts/BKxxxx.txt using Scanner(new File(...)) + catch (FileNotFoundException e).
	 */
	public String readReceiptTxt(String bookingCode) {
		String receiptPath = receiptsFolderPath + "/" + bookingCode + ".txt";
		File receiptFile = new File(receiptPath);
		if (!receiptFile.exists()) {
			return null;
		}

		String content = "";
		try {
			Scanner fileReader = new Scanner(receiptFile);
			while (fileReader.hasNextLine()) {
				content = content + fileReader.nextLine() + "\n";
			}
			fileReader.close();
			return content;
		} catch (FileNotFoundException e) {
			System.out.println("Receipt file not found: " + receiptPath);
			return null;
		}
	}

	/**
	 * Checks arrays to see if a seat is CONFIRMED. Cancelled bookings are skipped so seats are freed.
	 */
	public boolean isSeatBookedInCsv(
			String movie, String cinema, String date, String showtime, String hall, String seatLabel) {

		for (int i = 0; i < bookingCount; i++) {
			if (!"CONFIRMED".equalsIgnoreCase(bookingStatuses[i])) {
				continue;
			}

			boolean sameShowtime = bookingMovies[i].equalsIgnoreCase(cleanText(movie))
					&& bookingCinemas[i].equalsIgnoreCase(cleanText(cinema))
					&& bookingDates[i].equalsIgnoreCase(date)
					&& bookingShowtimes[i].equalsIgnoreCase(showtime)
					&& bookingHalls[i].equalsIgnoreCase(cleanText(hall));

			if (sameShowtime) {
				String[] seatsArray = bookingSeats[i].split("\\|");
				if (searchArray(seatsArray, seatsArray.length, seatLabel) != -1) {
					return true;
				}
			}
		}
		return false;
	}

	public int getUserCount() {
		return userCount;
	}

	public int getMovieCount() {
		return movieCount;
	}

	public int getBookingCount() {
		return bookingCount;
	}

	private String convertCommasToPipes(String seatLabels) {
		if (seatLabels == null || seatLabels.isEmpty()) {
			return "";
		}
		String[] parts = seatLabels.split(",");
		String result = "";
		for (int i = 0; i < parts.length; i++) {
			String seat = parts[i].trim();
			if (!seat.isEmpty()) {
				if (!result.isEmpty()) {
					result = result + "|";
				}
				result = result + seat;
			}
		}
		return result;
	}

	private String cleanText(String value) {
		if (value == null) {
			return "";
		}
		return value.replace(",", " ").replace("\n", " ").replace("\r", "").trim();
	}

	private long parseLongValue(String text, long defaultValue) {
		try {
			return Long.parseLong(text);
		} catch (NumberFormatException e) {
			return defaultValue;
		}
	}

	private int parseIntValue(String text, int defaultValue) {
		try {
			return Integer.parseInt(text);
		} catch (NumberFormatException e) {
			return defaultValue;
		}
	}

	private double parseDoubleValue(String text, double defaultValue) {
		try {
			return Double.parseDouble(text);
		} catch (NumberFormatException e) {
			return defaultValue;
		}
	}
}
