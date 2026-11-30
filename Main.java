// Shared State Holder
class BookingState {
    public static String selectedMovie = "";
    public static String selectedCinema = "";
    public static String selectedDate = "";
    public static boolean isUpcoming = false;
    public static String selectedHall = "";
    public static String selectedShowtime = "";
    public static boolean isVip = false;
    public static String selectedSeat = "";

    // Ticket Selection Variables
    public static double ticketPrice = 0.00;
    public static int ticketQuantity = 0;
    public static String orderText = "";
    public static double orderTotal = 0;
    public static int itemCount = 0;
    public static String snackName = "";
    public static double snackPrice = 0.00;
    public static String drinkName = "";
    public static double drinkPrice = 0.00;
    public static String payment = "Cash";
}

public class Main {
    public static void main(String[] args) {
        // Step 1: Select Movie, Location, Date
        MovieAndLocation.selectMovieType();
        MovieAndLocation.selectCinema();
        MovieAndLocation.selectDate();
        MovieAndLocation.displayRecipt();
        // Step 2: Select Hall and Showtime
        HallAndSnacks.selectHall();
        // Step 3: Select Ticket Type and Quantity
        HallAndSnacks.selectTicket();
        // Step 4: Handle Snack/Drink Ordering
        // VIP customers choose one free snack and one free drink.
        // Other customers can choose paid snacks and drinks.
        HallAndSnacks.snackMenu();

        // Step 5: Seat Selection
        String seat = SeatSelector.selectSeat(BookingState.selectedHall);

        if (seat != null) {
            BookingState.selectedSeat = seat;
            System.out.println("\nSuccess! You have booked seat: " + BookingState.selectedSeat);
        } else {
            System.out.println("Seat selection cancelled.");
            return;
        }

        // Step 6: Final Summary Receipt
        ReceiptDisplay.displayReceipt();
    }
}