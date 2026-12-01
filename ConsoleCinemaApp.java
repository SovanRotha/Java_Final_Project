import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.Scanner;

/**
 * Simple Cinema Booking System (Chapters 2, 3, 5, 6, 7, and 12).
 *
 * Uses ONLY beginner Java concepts taught in class:
 * - Chapters 2 & 3: Variables, primitive data types, if/else, switch
 * - Chapters 5 & 6: for, while, do-while loops, Scanner input, custom methods
 * - Chapter 7: 1D arrays, searching/updating arrays, passing arrays to methods
 * - Chapter 12: File, Scanner(new File(...)), PrintWriter(new FileWriter(...)), try-catch
 *
 * Shares the exact same files:
 *   data/users.csv, data/movies.csv, data/bookings.csv, and receipts/BKxxxx.txt
 */
public class ConsoleCinemaApp {

    static final int MAX_RECORDS = 1000;

    static final String USERS_FILE = "data/users.csv";
    static final String MOVIES_FILE = "data/movies.csv";
    static final String BOOKINGS_FILE = "data/bookings.csv";
    static final String RECEIPTS_FOLDER = "receipts";

    static final String USERS_HEADER = "ID,Name,Email,PasswordHash,Role";
    static final String MOVIES_HEADER = "ID,Title,Genre,DurationMin,ReleaseDate,Status,PosterUrl,Description";
    static final String BOOKINGS_HEADER =
            "BookingID,Customer,Movie,Cinema,Date,Showtime,Hall,Seats,Quantity,TicketPrice,TotalPrice,Status";

    // Chapter 7: Fixed options stored in 1D arrays
    static final String[] CINEMAS = {"Aeon Mall 1", "Aeon Mall 2", "Chip Mong Mega Mall"};
    static final String[] DATES = {"2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"};
    static final String[] SHOWTIMES = {"10:00", "13:00", "16:00", "19:00"};
    static final String[] HALL_TYPES = {"2D", "3D", "VIP"};

    static final String[] STANDARD_SEATS = {
        "A1", "A2", "A3", "A4", "A5", "A6",
        "B1", "B2", "B3", "B4", "B5", "B6",
        "C1", "C2", "C3", "C4", "C5", "C6",
        "D1", "D2", "D3", "D4", "D5", "D6"
    };
    static final String[] VIP_SEATS = {"V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8"};

    // Chapter 7: Parallel 1D arrays loaded from data/users.csv
    static String[] userNames = new String[MAX_RECORDS];
    static String[] userEmails = new String[MAX_RECORDS];
    static int userCount = 0;

    // Chapter 7: Parallel 1D arrays loaded from data/movies.csv
    static String[] movieTitles = new String[MAX_RECORDS];
    static String[] movieGenres = new String[MAX_RECORDS];
    static int[] movieDurations = new int[MAX_RECORDS];
    static String[] movieStatuses = new String[MAX_RECORDS];
    static int movieCount = 0;

    // Chapter 7: Parallel 1D arrays loaded from data/bookings.csv
    static String[] bookingCodes = new String[MAX_RECORDS];
    static String[] bookingCustomers = new String[MAX_RECORDS];
    static String[] bookingMovies = new String[MAX_RECORDS];
    static String[] bookingCinemas = new String[MAX_RECORDS];
    static String[] bookingDates = new String[MAX_RECORDS];
    static String[] bookingTimes = new String[MAX_RECORDS];
    static String[] bookingHalls = new String[MAX_RECORDS];
    static String[] bookingSeats = new String[MAX_RECORDS];
    static int[] bookingQuantities = new int[MAX_RECORDS];
    static double[] bookingPrices = new double[MAX_RECORDS];
    static double[] bookingTotals = new double[MAX_RECORDS];
    static String[] bookingStatuses = new String[MAX_RECORDS];
    static int bookingCount = 0;

    static Scanner input = new Scanner(System.in);

    public static void main(String[] args) {
        prepareFoldersAndFiles();
        loadUsersFromCsv();
        loadMoviesFromCsv();
        loadBookingsFromCsv();

        System.out.println("Loaded saved data -> Customers: " + userCount
                + ", Movies: " + movieCount + ", Bookings: " + bookingCount);

        runMainMenu();
    }

    // =========================================================================
    // MAIN MENU (Uses do-while and switch from Chapters 3 & 5)
    // =========================================================================

    public static void runMainMenu() {
        int choice;
        do {
            System.out.println("\n========================================");
            System.out.println("      CINEMA TICKET BOOKING SYSTEM      ");
            System.out.println("========================================");
            System.out.println("1. Book Ticket");
            System.out.println("2. View Movies");
            System.out.println("3. View Booking History");
            System.out.println("4. Cancel Booking");
            System.out.println("5. Register Customer");
            System.out.println("6. Exit");
            System.out.print("Enter your choice (1-6): ");

            choice = readNumber(1, 6);

            switch (choice) {
                case 1:
                    bookTicketFlow();
                    break;
                case 2:
                    displayMovieList();
                    break;
                case 3:
                    displayBookingHistory();
                    break;
                case 4:
                    cancelBookingFlow();
                    break;
                case 5:
                    registerCustomerFlow();
                    break;
                case 6:
                    System.out.println("Thank you for using CineBook. Goodbye!");
                    break;
                default:
                    System.out.println("Invalid option.");
                    break;
            }
        } while (choice != 6);
    }

    // =========================================================================
    // BOOKING PROCESS (Chapters 3, 5, 6, 7)
    // =========================================================================

    public static void bookTicketFlow() {
        System.out.print("\nEnter customer name: ");
        String customer = readRequiredText();

        String movie = chooseMovie();
        if (movie == null) {
            return;
        }

        String cinema = chooseFromArray("Select Cinema Branch", CINEMAS, CINEMAS.length);
        String date = chooseFromArray("Select Screening Date", DATES, DATES.length);
        String showtime = chooseFromArray("Select Showtime", SHOWTIMES, SHOWTIMES.length);
        String hall = chooseHallType();
        double ticketPrice = getHallPrice(hall);

        String[] hallSeatArray = getSeatsForHall(hall);
        int freeSeats = countAvailableSeats(hallSeatArray, movie, cinema, date, showtime, hall);
        if (freeSeats == 0) {
            System.out.println("Sorry, all seats for this showtime are already booked!");
            return;
        }

        int maxAllowed = freeSeats < 8 ? freeSeats : 8;
        System.out.print("\nEnter number of tickets (1-" + maxAllowed + "): ");
        int quantity = readNumber(1, maxAllowed);

        String selectedSeats = chooseSeats(hallSeatArray, movie, cinema, date, showtime, hall, quantity);
        double totalPrice = ticketPrice * quantity;

        printBookingSummary(customer, movie, cinema, date, showtime, hall, selectedSeats, quantity, ticketPrice, totalPrice);

        System.out.print("Confirm this booking? (yes/no): ");
        String answer = input.nextLine().trim();
        if (!answer.equalsIgnoreCase("yes") && !answer.equalsIgnoreCase("y")) {
            System.out.println("Booking cancelled before confirmation.");
            return;
        }

        String bookingId = generateNextBookingId();
        saveNewBooking(bookingId, customer, movie, cinema, date, showtime, hall, selectedSeats, quantity, ticketPrice, totalPrice);
        writeReceiptFile(bookingId, customer, movie, cinema, date, showtime, hall, selectedSeats, quantity, ticketPrice, totalPrice, "CONFIRMED");

        System.out.println("\nBooking confirmed! Booking ID: " + bookingId);
        System.out.println("Saved to " + BOOKINGS_FILE + " and " + RECEIPTS_FOLDER + "/" + bookingId + ".txt");
    }

    public static String chooseMovie() {
        String[] nowShowing = new String[MAX_RECORDS];
        int showingTotal = 0;

        for (int i = 0; i < movieCount; i++) {
            if ("NOW_SHOWING".equalsIgnoreCase(movieStatuses[i])) {
                nowShowing[showingTotal] = movieTitles[i];
                showingTotal++;
            }
        }

        if (showingTotal == 0) {
            System.out.println("No movies are currently showing.");
            return null;
        }

        return chooseFromArray("Select Movie (Now Showing)", nowShowing, showingTotal);
    }

    public static String chooseHallType() {
        System.out.println("\n--- Select Hall Type ---");
        for (int i = 0; i < HALL_TYPES.length; i++) {
            String type = HALL_TYPES[i];
            System.out.printf("%d. %s ($%.2f per ticket)%n", (i + 1), type, getHallPrice(type));
        }
        System.out.print("Select option (1-" + HALL_TYPES.length + "): ");
        int index = readNumber(1, HALL_TYPES.length) - 1;
        return HALL_TYPES[index];
    }

    /**
     * Chapter 3 switch statement: returns ticket price based on hall type.
     */
    public static double getHallPrice(String hallType) {
        switch (hallType) {
            case "3D":
                return 7.00;
            case "VIP":
                return 12.00;
            case "2D":
            default:
                return 5.00;
        }
    }

    public static String[] getSeatsForHall(String hallType) {
        if ("VIP".equalsIgnoreCase(hallType)) {
            return VIP_SEATS;
        }
        return STANDARD_SEATS;
    }

    /**
     * Displays the seat map and lets the customer select multiple available seats.
     */
    public static String chooseSeats(
            String[] hallSeats, String movie, String cinema, String date, String showtime, String hall, int quantity) {

        displaySeatLayout(hallSeats, movie, cinema, date, showtime, hall);

        String[] picked = new String[quantity];
        int pickedCount = 0;

        while (pickedCount < quantity) {
            System.out.print("Enter seat #" + (pickedCount + 1) + ": ");
            String seat = input.nextLine().trim().toUpperCase();

            if (findIndexInArray(hallSeats, hallSeats.length, seat) == -1) {
                System.out.println("Invalid seat code. Please choose a seat shown on the map.");
            } else if (isSeatBooked(movie, cinema, date, showtime, hall, seat)) {
                System.out.println("Seat " + seat + " is already booked. Please choose another seat.");
            } else if (findIndexInArray(picked, pickedCount, seat) != -1) {
                System.out.println("You already selected " + seat + ". Choose a different seat.");
            } else {
                picked[pickedCount] = seat;
                pickedCount++;
            }
        }

        return joinArrayWithPipe(picked, pickedCount);
    }

    public static void displaySeatLayout(
            String[] hallSeats, String movie, String cinema, String date, String showtime, String hall) {

        int seatsPerRow = "VIP".equalsIgnoreCase(hall) ? 4 : 6;
        System.out.println("\n============= [ SCREEN ] =============");
        for (int i = 0; i < hallSeats.length; i++) {
            String code = hallSeats[i];
            if (isSeatBooked(movie, cinema, date, showtime, hall, code)) {
                System.out.print("[XX] ");
            } else {
                System.out.printf("%-4s ", code);
            }
            if ((i + 1) % seatsPerRow == 0) {
                System.out.println();
            }
        }
        System.out.println("([XX] = Booked, seat code = Available)");
        System.out.println("======================================");
    }

    public static int countAvailableSeats(
            String[] hallSeats, String movie, String cinema, String date, String showtime, String hall) {
        int available = 0;
        for (int i = 0; i < hallSeats.length; i++) {
            if (!isSeatBooked(movie, cinema, date, showtime, hall, hallSeats[i])) {
                available++;
            }
        }
        return available;
    }

    public static boolean isSeatBooked(
            String movie, String cinema, String date, String showtime, String hall, String seat) {
        for (int i = 0; i < bookingCount; i++) {
            if (!"CONFIRMED".equalsIgnoreCase(bookingStatuses[i])) {
                continue;
            }
            boolean sameShow = bookingMovies[i].equalsIgnoreCase(movie)
                    && bookingCinemas[i].equalsIgnoreCase(cinema)
                    && bookingDates[i].equalsIgnoreCase(date)
                    && bookingTimes[i].equalsIgnoreCase(showtime)
                    && bookingHalls[i].equalsIgnoreCase(hall);

            if (sameShow) {
                String[] lockedSeats = bookingSeats[i].split("\\|");
                if (findIndexInArray(lockedSeats, lockedSeats.length, seat) != -1) {
                    return true;
                }
            }
        }
        return false;
    }

    public static void printBookingSummary(
            String customer, String movie, String cinema, String date, String showtime,
            String hall, String seats, int quantity, double ticketPrice, double totalPrice) {

        System.out.println("\n----------- BOOKING SUMMARY -----------");
        System.out.println("Customer : " + customer);
        System.out.println("Movie    : " + movie);
        System.out.println("Cinema   : " + cinema);
        System.out.println("Date     : " + date + " at " + showtime);
        System.out.println("Hall     : " + hall);
        System.out.println("Seats    : " + seats.replace("|", ", "));
        System.out.printf("Price    : $%.2f x %d = $%.2f%n", ticketPrice, quantity, totalPrice);
        System.out.println("---------------------------------------");
    }

    // =========================================================================
    // VIEW MOVIES, VIEW HISTORY, CANCEL BOOKING, REGISTER CUSTOMER
    // =========================================================================

    public static void displayMovieList() {
        loadMoviesFromCsv();
        System.out.println("\n================ MOVIE CATALOG ================");
        if (movieCount == 0) {
            System.out.println("No movies found in " + MOVIES_FILE);
            return;
        }
        for (int i = 0; i < movieCount; i++) {
            System.out.printf("%d. %s | %s | %d min | %s%n",
                    (i + 1), movieTitles[i], movieGenres[i], movieDurations[i], movieStatuses[i]);
        }
    }

    /**
     * Reads data/bookings.csv using Scanner + File and prints Booking ID, Movie, Date, Seats, Total, Status.
     */
    public static void displayBookingHistory() {
        loadBookingsFromCsv();
        System.out.println("\n================ BOOKING HISTORY ================");
        if (bookingCount == 0) {
            System.out.println("No bookings saved yet.");
            return;
        }
        for (int i = 0; i < bookingCount; i++) {
            System.out.printf("%s | Movie: %s | Date: %s %s | Hall: %s | Seats: %s | Total: $%.2f | Status: %s%n",
                    bookingCodes[i], bookingMovies[i], bookingDates[i], bookingTimes[i],
                    bookingHalls[i], bookingSeats[i], bookingTotals[i], bookingStatuses[i]);
        }
    }

    public static void cancelBookingFlow() {
        loadBookingsFromCsv();
        if (bookingCount == 0) {
            System.out.println("\nNo bookings available to cancel.");
            return;
        }

        displayBookingHistory();
        System.out.print("\nEnter Booking ID to cancel (e.g. BK1001): ");
        String code = input.nextLine().trim().toUpperCase();

        int index = findIndexInArray(bookingCodes, bookingCount, code);
        if (index == -1) {
            System.out.println("Booking ID not found.");
            return;
        }
        if ("CANCELLED".equalsIgnoreCase(bookingStatuses[index])) {
            System.out.println("That booking is already CANCELLED.");
            return;
        }

        // Update status in array without deleting the transaction
        bookingStatuses[index] = "CANCELLED";
        rewriteAllBookingsToCsv();
        writeReceiptFile(
                bookingCodes[index], bookingCustomers[index], bookingMovies[index],
                bookingCinemas[index], bookingDates[index], bookingTimes[index],
                bookingHalls[index], bookingSeats[index], bookingQuantities[index],
                bookingPrices[index], bookingTotals[index], "CANCELLED");

        System.out.println("Booking " + bookingCodes[index] + " is now CANCELLED. Seats (" + bookingSeats[index] + ") are available again.");
    }

    public static void registerCustomerFlow() {
        System.out.print("\nEnter customer full name: ");
        String name = cleanCsvText(readRequiredText());

        System.out.print("Enter customer email: ");
        String email = cleanCsvText(readRequiredText()).toLowerCase();

        if (findIndexInArray(userEmails, userCount, email) != -1) {
            System.out.println("That email is already registered in " + USERS_FILE);
            return;
        }

        int newId = userCount + 10;
        if (userCount < MAX_RECORDS) {
            userNames[userCount] = name;
            userEmails[userCount] = email;
            userCount++;
        }

        try {
            PrintWriter writer = new PrintWriter(new FileWriter(USERS_FILE, true));
            writer.println(newId + "," + name + "," + email + ",console_account,USER");
            writer.close();
            System.out.println("Customer saved to " + USERS_FILE);
        } catch (IOException e) {
            System.out.println("Error saving customer to " + USERS_FILE);
        }
    }

    // =========================================================================
    // CHAPTER 12 FILE I/O METHODS (File, Scanner, PrintWriter, FileWriter, try-catch)
    // =========================================================================

    public static void prepareFoldersAndFiles() {
        File dataDir = new File("data");
        if (!dataDir.exists()) {
            dataDir.mkdirs();
        }
        File receiptsDir = new File(RECEIPTS_FOLDER);
        if (!receiptsDir.exists()) {
            receiptsDir.mkdirs();
        }

        createCsvHeaderIfMissing(USERS_FILE, USERS_HEADER);
        createCsvHeaderIfMissing(BOOKINGS_FILE, BOOKINGS_HEADER);

        File moviesFile = new File(MOVIES_FILE);
        if (!moviesFile.exists() || moviesFile.length() == 0) {
            writeDefaultMoviesCsv();
        }
    }

    public static void createCsvHeaderIfMissing(String path, String header) {
        File file = new File(path);
        if (file.exists() && file.length() > 0) {
            return;
        }
        try {
            PrintWriter writer = new PrintWriter(new FileWriter(path, false));
            writer.println(header);
            writer.close();
        } catch (IOException e) {
            System.out.println("Could not create file: " + path);
        }
    }

    public static void writeDefaultMoviesCsv() {
        try {
            PrintWriter writer = new PrintWriter(new FileWriter(MOVIES_FILE, false));
            writer.println(MOVIES_HEADER);
            writer.println("1,Avengers: Doomsday,Action / Sci-Fi,150,2026-11-24,NOW_SHOWING,,Earth's mightiest heroes unite.");
            writer.println("2,Spider-Man,Action / Adventure,135,2026-11-27,NOW_SHOWING,,Peter Parker protects New York.");
            writer.println("3,Inside Out 2,Animation / Family,100,2026-11-17,NOW_SHOWING,,Riley meets new emotions.");
            writer.println("4,Dune: Part Three,Sci-Fi / Drama,165,2026-12-15,UPCOMING,,Paul Atreides faces Arrakis.");
            writer.close();
        } catch (IOException e) {
            System.out.println("Could not seed movies.csv.");
        }
    }

    public static void loadUsersFromCsv() {
        userCount = 0;
        try {
            Scanner fileReader = new Scanner(new File(USERS_FILE));
            while (fileReader.hasNextLine()) {
                String line = fileReader.nextLine().trim();
                if (line.isEmpty() || line.startsWith("ID,")) {
                    continue;
                }
                String[] parts = line.split(",", -1);
                if (parts.length < 3 || userCount >= MAX_RECORDS) {
                    continue;
                }
                String email = parts[2].trim();
                if (findIndexInArray(userEmails, userCount, email) != -1) {
                    continue;
                }
                userNames[userCount] = parts[1].trim();
                userEmails[userCount] = email;
                userCount++;
            }
            fileReader.close();
        } catch (FileNotFoundException e) {
            System.out.println("users.csv not found. Starting with empty user list.");
        }
    }

    public static void loadMoviesFromCsv() {
        movieCount = 0;
        try {
            Scanner fileReader = new Scanner(new File(MOVIES_FILE));
            while (fileReader.hasNextLine()) {
                String line = fileReader.nextLine().trim();
                if (line.isEmpty() || line.startsWith("ID,")) {
                    continue;
                }
                String[] parts = line.split(",", 8);
                if (parts.length < 6 || movieCount >= MAX_RECORDS) {
                    continue;
                }
                String title = parts[1].trim();
                if (findIndexInArray(movieTitles, movieCount, title) != -1) {
                    continue;
                }
                movieTitles[movieCount] = title;
                movieGenres[movieCount] = parts[2].trim();
                movieDurations[movieCount] = parseSafeInt(parts[3].trim(), 120);
                movieStatuses[movieCount] = parts[5].trim();
                movieCount++;
            }
            fileReader.close();
        } catch (FileNotFoundException e) {
            System.out.println("movies.csv not found. Starting with empty movie list.");
        }
    }

    public static void loadBookingsFromCsv() {
        bookingCount = 0;
        try {
            Scanner fileReader = new Scanner(new File(BOOKINGS_FILE));
            while (fileReader.hasNextLine()) {
                String line = fileReader.nextLine().trim();
                if (line.isEmpty() || line.startsWith("BookingID,")) {
                    continue;
                }
                String[] parts = line.split(",", -1);
                if (parts.length < 12 || bookingCount >= MAX_RECORDS) {
                    continue;
                }
                String id = parts[0].trim();
                if (findIndexInArray(bookingCodes, bookingCount, id) != -1) {
                    continue;
                }
                bookingCodes[bookingCount] = id;
                bookingCustomers[bookingCount] = parts[1].trim();
                bookingMovies[bookingCount] = parts[2].trim();
                bookingCinemas[bookingCount] = parts[3].trim();
                bookingDates[bookingCount] = parts[4].trim();
                bookingTimes[bookingCount] = parts[5].trim();
                bookingHalls[bookingCount] = parts[6].trim();
                bookingSeats[bookingCount] = parts[7].trim();
                bookingQuantities[bookingCount] = parseSafeInt(parts[8].trim(), 1);
                bookingPrices[bookingCount] = parseSafeDouble(parts[9].trim(), 0.0);
                bookingTotals[bookingCount] = parseSafeDouble(parts[10].trim(), 0.0);
                bookingStatuses[bookingCount] = parts[11].trim();
                bookingCount++;
            }
            fileReader.close();
        } catch (FileNotFoundException e) {
            System.out.println("bookings.csv not found. Starting with empty booking list.");
        }
    }

    public static void saveNewBooking(
            String id, String customer, String movie, String cinema, String date,
            String time, String hall, String seats, int qty, double price, double total) {

        String cleanCust = cleanCsvText(customer);
        if (bookingCount < MAX_RECORDS) {
            bookingCodes[bookingCount] = id;
            bookingCustomers[bookingCount] = cleanCust;
            bookingMovies[bookingCount] = movie;
            bookingCinemas[bookingCount] = cinema;
            bookingDates[bookingCount] = date;
            bookingTimes[bookingCount] = time;
            bookingHalls[bookingCount] = hall;
            bookingSeats[bookingCount] = seats;
            bookingQuantities[bookingCount] = qty;
            bookingPrices[bookingCount] = price;
            bookingTotals[bookingCount] = total;
            bookingStatuses[bookingCount] = "CONFIRMED";
            bookingCount++;
        }

        try {
            PrintWriter writer = new PrintWriter(new FileWriter(BOOKINGS_FILE, true));
            writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%d,%.2f,%.2f,CONFIRMED%n",
                    id, cleanCust, movie, cinema, date, time, hall, seats, qty, price, total);
            writer.close();
        } catch (IOException e) {
            System.out.println("Error saving booking to " + BOOKINGS_FILE);
        }
    }

    public static void rewriteAllBookingsToCsv() {
        try {
            PrintWriter writer = new PrintWriter(new FileWriter(BOOKINGS_FILE, false));
            writer.println(BOOKINGS_HEADER);
            for (int i = 0; i < bookingCount; i++) {
                writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%d,%.2f,%.2f,%s%n",
                        bookingCodes[i], bookingCustomers[i], bookingMovies[i], bookingCinemas[i],
                        bookingDates[i], bookingTimes[i], bookingHalls[i], bookingSeats[i],
                        bookingQuantities[i], bookingPrices[i], bookingTotals[i], bookingStatuses[i]);
            }
            writer.close();
        } catch (IOException e) {
            System.out.println("Error updating " + BOOKINGS_FILE);
        }
    }

    public static void writeReceiptFile(
            String id, String customer, String movie, String cinema, String date,
            String time, String hall, String seats, int qty, double price, double total, String status) {

        String path = RECEIPTS_FOLDER + "/" + id + ".txt";
        try {
            PrintWriter writer = new PrintWriter(new FileWriter(path, false));
            writer.println("========================================");
            writer.println("         CINEMA BOOKING RECEIPT");
            writer.println("========================================");
            writer.println("Booking ID       : " + id);
            writer.println("Customer Name    : " + customer);
            writer.println("----------------------------------------");
            writer.println("Movie            : " + movie);
            writer.println("Cinema Location  : " + cinema);
            writer.println("Date             : " + date);
            writer.println("Showtime         : " + time);
            writer.println("Hall Type        : " + hall);
            writer.println("Selected Seats   : " + seats.replace("|", ", "));
            writer.println("----------------------------------------");
            writer.println("Ticket Quantity  : " + qty);
            writer.printf("Ticket Price     : $%.2f%n", price);
            writer.printf("Total Price      : $%.2f%n", total);
            writer.println("Booking Status   : " + status);
            writer.println("========================================");
            writer.close();
        } catch (IOException e) {
            System.out.println("Error generating receipt file: " + path);
        }
    }

    // =========================================================================
    // CHAPTER 6 & 7 ARRAY AND INPUT HELPER METHODS
    // =========================================================================

    public static int findIndexInArray(String[] array, int count, String target) {
        for (int i = 0; i < count; i++) {
            if (array[i] != null && array[i].equalsIgnoreCase(target)) {
                return i;
            }
        }
        return -1;
    }

    public static String chooseFromArray(String title, String[] options, int count) {
        System.out.println("\n--- " + title + " ---");
        for (int i = 0; i < count; i++) {
            System.out.println((i + 1) + ". " + options[i]);
        }
        System.out.print("Select option (1-" + count + "): ");
        int index = readNumber(1, count) - 1;
        return options[index];
    }

    public static String joinArrayWithPipe(String[] items, int count) {
        String joined = "";
        for (int i = 0; i < count; i++) {
            if (i > 0) {
                joined = joined + "|";
            }
            joined = joined + items[i];
        }
        return joined;
    }

    public static String generateNextBookingId() {
        int maxNumber = 1000;
        for (int i = 0; i < bookingCount; i++) {
            if (bookingCodes[i] != null && bookingCodes[i].startsWith("BK")) {
                int num = parseSafeInt(bookingCodes[i].substring(2), 1000);
                if (num > maxNumber) {
                    maxNumber = num;
                }
            }
        }
        return "BK" + (maxNumber + 1);
    }

    public static int readNumber(int min, int max) {
        while (true) {
            String raw = input.nextLine().trim();
            try {
                int val = Integer.parseInt(raw);
                if (val >= min && val <= max) {
                    return val;
                }
            } catch (NumberFormatException e) {
                // Ask user to enter a valid number below
            }
            System.out.print("Invalid input. Enter a number (" + min + "-" + max + "): ");
        }
    }

    public static String readRequiredText() {
        while (true) {
            String text = input.nextLine().trim();
            if (!text.isEmpty()) {
                return text;
            }
            System.out.print("Cannot be empty. Please enter again: ");
        }
    }

    public static String cleanCsvText(String text) {
        return text.replace(",", " ").trim();
    }

    public static int parseSafeInt(String text, int fallback) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public static double parseSafeDouble(String text, double fallback) {
        try {
            return Double.parseDouble(text);
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
