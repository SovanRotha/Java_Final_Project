
public class ReceiptDisplay {

    public static void displayReceipt() {
        double ticketPrice = BookingState.ticketPrice;
        int ticketQuantity = BookingState.ticketQuantity;
        double ticketTotal = ticketPrice * ticketQuantity;
        // Use the total of all selected food and drinks
        double foodDrinkTotal = BookingState.orderTotal;
        double total = ticketTotal + foodDrinkTotal;


        System.out.println("\n========================================");
        System.out.println("              BOOKING RECEIPT");
        System.out.println("========================================");
        System.out.println("Movie        : " + BookingState.selectedMovie);
        System.out.println("Cinema       : " + BookingState.selectedCinema);
        System.out.println("Date         : " + BookingState.selectedDate);
        System.out.println("Hall         : " + BookingState.selectedHall);
        System.out.println("Showtime     : " + BookingState.selectedShowtime);
        System.out.println("Seat         : " + BookingState.selectedSeat);

        System.out.println("----------------------------------------");
        System.out.println("TICKET");
        System.out.printf("Ticket Price : $%.2f%n", ticketPrice);
        System.out.println("Quantity     : " + ticketQuantity);
        System.out.printf("Ticket Total : $%.2f%n", ticketTotal);

        System.out.println("----------------------------------------");
        System.out.println("FOOD & DRINK");

        if (BookingState.itemCount > 0) {
            System.out.print(BookingState.orderText);
        } else {
            System.out.println("No food or drinks selected.");
        }

        System.out.printf("Food/Drink Total: $%.2f%n", foodDrinkTotal);

        System.out.println("----------------------------------------");
        System.out.printf("FINAL TOTAL  : $%.2f%n", total);
        System.out.println("Payment      : " + BookingState.payment);

        System.out.println("========================================");
        System.out.println("          ENJOY YOUR MOVIE");
        System.out.println("========================================");
    }
}