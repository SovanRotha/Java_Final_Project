import java.util.Scanner;

public class HallAndSnacks {
    static Scanner input = new Scanner(System.in);

    // Helper method to safely read integer input from strings
    static int readChoice() {
        while (!input.hasNextInt()) {
            System.out.print("Please enter a valid number: ");
            input.nextLine();
        }
        int choice = input.nextInt();
        input.nextLine();
        return choice;
    }

    public static void displayHalls() {
        System.out.println("\n-------Hall-------");
        System.out.println("1. IMAX");
        System.out.println("2. 2D");
        System.out.println("3. 3D");
        System.out.println("4. ScreenX");
        System.out.println("5. VIP (free snack and drink)");
    }

    public static String getHallName(int hall) {
        switch (hall) {
            case 1: return "IMAX";
            case 2: return "2D";
            case 3: return "3D";
            case 4: return "ScreenX";
            case 5: return "VIP";
            default: return "";
        }
    }

    public static String getShowtime(int hall, int choice) {
        switch (hall) {
            case 1:
                if (choice == 1) return "10:00 am";
                if (choice == 2) return "4:00 pm";
                if (choice == 3) return "6:00 pm";
                break;
            case 2:
                if (choice == 1) return "1:00 pm";
                break;
            case 3:
                if (choice == 1) return "10:00 am";
                if (choice == 2) return "1:00 pm";
                break;
            case 4:
                if (choice == 1) return "6:00 pm";
                break;
            case 5:
                if (choice == 1) return "11:00 am";
                if (choice == 2) return "3:30 pm";
                break;
        }
        return "";
    }

    public static void displayShowtimes(int hall) {
        System.out.println("\n--------" + getHallName(hall) + " Hall--------");
        System.out.println("0. Go back");
        int i = 1;
        String time = getShowtime(hall, i);
        while (!time.equals("")) {
            System.out.println(i + ". " + time);
            i++;
            time = getShowtime(hall, i);
        }
    }

    public static boolean selectShowtime(int hall) {
        boolean done = false;
        boolean chosen = false;

        while (!done) {
            displayShowtimes(hall);
            System.out.print("Please select your showtime: ");
            int choice = readChoice();

            if (choice == 0) {
                done = true;
            } else {
                String time = getShowtime(hall, choice);
                if (time.equals("")) {
                    System.out.println("Invalid showtime");
                } else {
                    BookingState.selectedShowtime = time;
                    System.out.println("You selected " + getHallName(hall) + " Hall at " + BookingState.selectedShowtime);
                    if (hall == 5) {
                        BookingState.isVip = true;
                    }
                    chosen = true;
                    done = true;
                }
            }
        }
        return chosen;
    }

    public static void selectHall() {
        boolean chosen = false;

        while (!chosen) {
            displayHalls();
            System.out.print("Please select your hall (1-5): ");
            int hall = readChoice();

            if (hall >= 1 && hall <= 5) {
                BookingState.selectedHall = getHallName(hall);
                chosen = selectShowtime(hall);
            } else {
                System.out.println("Invalid hall");
            }
        }
    }

    // ---------- Ticket Pricing Based on Hall ----------

    public static void selectTicket() {
        double price = 8.00;

        switch (BookingState.selectedHall) {
            case "IMAX":
            case "ScreenX":
                price = 11.00;
                break;
            case "3D":
                price = 10.00;
                break;
            case "VIP":
                price = 18.00;
                break;
            case "2D":
            default:
                price = 8.00;
                break;
        }

        BookingState.ticketPrice = price;

        System.out.println("\n------- Ticket -------");
        System.out.println("Selected Hall: " + BookingState.selectedHall
                + " ($" + BookingState.ticketPrice + " per ticket)");

        System.out.print("Please enter number of tickets: ");
        BookingState.ticketQuantity = readChoice();

        while (BookingState.ticketQuantity <= 0) {
            System.out.println("Invalid number! Tickets must be greater than 0.");
            System.out.print("Please enter number of tickets again: ");
            BookingState.ticketQuantity = readChoice();
        }

        System.out.println("You selected " + BookingState.ticketQuantity
                + " ticket(s) at $" + BookingState.ticketPrice + " each.");
    }


    public static void addItem(String name, double price, boolean isDrink) {
        System.out.println("Added: " + name + " : $" + price);
        BookingState.orderText += name + " : $" + price + "\n";
        BookingState.orderTotal += price;
        BookingState.itemCount++;

        if (isDrink) {
            BookingState.drinkName = name;
            BookingState.drinkPrice = price;
        } else {
            BookingState.snackName = name;
            BookingState.snackPrice = price;
        }
    }

    public static void clearOrder() {
        BookingState.orderText = "";
        BookingState.orderTotal = 0;
        BookingState.itemCount = 0;
        BookingState.snackName = "";
        BookingState.snackPrice = 0.00;
        BookingState.drinkName = "";
        BookingState.drinkPrice = 0.00;
    }

    public static void pickPopcorn(String flavor) {
        String name = flavor + " Popcorn";
        boolean done = false;

        while (!done) {
            System.out.println("\n0. Go back");
            System.out.println("1. S | 1.99$");
            System.out.println("2. M | 3.99$");
            System.out.println("3. L | 4.99$");
            System.out.print("Pick size of your snack: ");

            int size = readChoice();
            done = true;

            switch (size) {
                case 0:
                    System.out.println("Going back...");
                    break;
                case 1: addItem(name + " (S)", 1.99, false); break;
                case 2: addItem(name + " (M)", 3.99, false); break;
                case 3: addItem(name + " (L)", 4.99, false); break;
                default:
                    System.out.println("Invalid size. Please try again!");
                    done = false;
            }
        }
    }

    public static void pickHotdog() {
        boolean done = false;

        while (!done) {
            System.out.println("\nPick type of your snack:");
            System.out.println("0. Go back");
            System.out.println("1. Normal hotdog | 1.99$");
            System.out.println("2. Cheese hotdog | 2.50$");
            System.out.println("3. Spicy hotdog | 3.99$");
            int type = readChoice();
            done = true;

            switch (type) {
                case 0:
                    System.out.println("Going back...");
                    break;
                case 1: addItem("Normal hotdog", 1.99, false); break;
                case 2: addItem("Cheese hotdog", 2.50, false); break;
                case 3: addItem("Spicy hotdog", 3.99, false); break;
                default:
                    System.out.println("Invalid hotdog. Please try again!");
                    done = false;
            }
        }
    }

    public static void pickSoda(String name) {
        boolean done = false;
        while (!done) {
            System.out.println("\n0. Go back");
            System.out.println("1. S | 1.50$");
            System.out.println("2. M | 2.50$");
            System.out.println("3. L | 2.99$");
            System.out.print("Pick size of your drink: ");
            int size = readChoice();
            done = true;
            switch (size) {
                case 0:
                    System.out.println("Going back...");
                    break;
                case 1: addItem(name + " (S)", 1.50, true); break;
                case 2: addItem(name + " (M)", 2.50, true); break;
                case 3: addItem(name + " (L)", 2.99, true); break;
                default:
                    System.out.println("Invalid size. Please try again!");
                    done = false;
            }
        }
    }

    public static void pickWater() {
        boolean done = false;

        while (!done) {
            System.out.println("\n0. Go back");
            System.out.println("1. S | 500ml  | 1.00$");
            System.out.println("2. M | 1500ml | 1.99$");
            System.out.print("Pick size of your drink: ");
            int size = readChoice();
            done = true;

            switch (size) {
                case 0:
                    System.out.println("Going back...");
                    break;
                case 1: addItem("Water (500ml)", 1.00, true); break;
                case 2: addItem("Water (1500ml)", 1.99, true); break;
                default:
                    System.out.println("Invalid size. Please try again!");
                    done = false;
            }
        }
    }

    public static boolean orderSnackAndDrink() {
        boolean allDone = false;

        while (!allDone) {
            boolean snackDone = false;
            while (!snackDone) {
                System.out.println("\n-------Snack--------");
                System.out.println("0. Go back");
                System.out.println("1. Sweet Popcorn");
                System.out.println("2. Cheese Popcorn");
                System.out.println("3. Seaweed Popcorn");
                System.out.println("4. Caramel Popcorn");
                System.out.println("5. Hotdog");
                System.out.println("6. Done / Skip");
                System.out.print("Please select your snack: ");
                int snack = readChoice();

                switch (snack) {
                    case 0: clearOrder(); return false;
                    case 1: pickPopcorn("Sweet"); break;
                    case 2: pickPopcorn("Cheese"); break;
                    case 3: pickPopcorn("Seaweed"); break;
                    case 4: pickPopcorn("Caramel"); break;
                    case 5: pickHotdog(); break;
                    case 6: snackDone = true; break;
                    default: System.out.println("Invalid snack. Try again!");
                }
            }

            boolean drinkDone = false;
            while (!drinkDone) {
                System.out.println("\n-------Drink--------");
                System.out.println("0. Go back (to snacks)");
                System.out.println("1. Coke");
                System.out.println("2. Sprite");
                System.out.println("3. Water");
                System.out.println("4. Done / Skip");
                System.out.print("Please select your drink: ");
                int drink = readChoice();

                switch (drink) {
                    case 0: drinkDone = true; break;
                    case 1: pickSoda("Coke"); break;
                    case 2: pickSoda("Sprite"); break;
                    case 3: pickWater(); break;
                    case 4: drinkDone = true; allDone = true; break;
                    default: System.out.println("Invalid drink. Try again!");
                }
            }
        }
        return true;
    }

    public static void printOrder() {
        double total = Math.round(BookingState.orderTotal * 100) / 100.0;

        System.out.println("\n-------Your Order--------");
        if (BookingState.itemCount == 0) {
            System.out.println("Nothing ordered.");
        } else {
            System.out.print(BookingState.orderText);
        }
        System.out.println("Total : $" + total);
        System.out.println("Enjoy your movie!!");
    }


    public static void snackMenu() {

        if (BookingState.isVip) {
            System.out.println("\n------- VIP Package -------");
            System.out.println("Each VIP ticket includes:");
            System.out.println("- Caramel Popcorn");
            System.out.println("- Coke");
            System.out.println("No extra charge for VIP food and drinks!");

            for (int i = 1; i <= BookingState.ticketQuantity; i++) {
                addItem("Caramel Popcorn (VIP Set)", 0.00, false);
                addItem("Coke (VIP Set)", 0.00, true);
            }

            printOrder();
            return;
        }

        // Regular paid snack menu for 2D, 3D, IMAX, and ScreenX
        boolean answered = false;

        while (!answered) {
            System.out.print("\nDo you want to buy Snack and Drink? (yes/no): ");
            String choice = input.nextLine().trim();

            if (choice.equalsIgnoreCase("yes")) {
                boolean ordered = orderSnackAndDrink();

                if (ordered) {
                    printOrder();
                    answered = true;
                }
            } else if (choice.equalsIgnoreCase("no")) {
                System.out.println("No snack and drink. Enjoy your movie!");
                answered = true;
            } else {
                System.out.println("Invalid input. Please try again!");
            }
        }
    }

}