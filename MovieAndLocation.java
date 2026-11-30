import java.util.Scanner;

public class MovieAndLocation {
    static Scanner input = new Scanner(System.in);
    static int showingDays = 10;
    static int showingCount = 10;
    static int upcomingCount = 5;
    static int cinemaCount = 6;

    // ==== validate the input =====
    static int readChoice() {
        while (!input.hasNextInt()) {
            System.out.print("Please enter a valid number: ");
            input.nextLine(); // read the leftover newline and return an empty string
        }
        int choice = input.nextInt();
        input.nextLine();
        return choice;
    }

    // === Current movie ====
    public static String getShowingMovie(int n) {
        switch (n) {
            case 1: return "Avengers: Doomsday";
            case 2: return "Spider-Man: Beyond the Spider-Verse";
            case 3: return "Avatar: Fire and Ash";
            case 4: return "Inside Out 2";
            case 5: return "Dune: Part Two";
            case 6: return "Deadpool & Wolverine";
            case 7: return "Kung Fu Panda 4";
            case 8: return "Interstellar";
            case 9: return "Oppenheimer";
            case 10: return "Godzilla x Kong: The New Empire";
            default: return "";
        }
    }


    // === Upcoming movie ===
    public static String getUpcomingMovie(int n) {
        switch (n) {
            case 1: return "Dune: Part Three";
            case 2: return "The Hunger Games";
            case 3: return "Jumanji 3";
            case 4: return "Ice Age: Boiling Point";
            case 5: return "Shrek 5";
            default: return "";
        }
    }

    // === Upcoming date ===
    public static String getUpcomingDate(int n) {
        switch (n) {
            case 1: return "Sat, 24 Oct 2026";
            case 2: return "Sat, 31 Oct 2026";
            case 3: return "Mon, 09 Nov 2026";
            case 4: return "Tue, 24 Nov 2026";
            case 5: return "Wed, 09 Dec 2026";
            default: return "";
        }
    }

    // === showing date ===
    public static String getShowingDate(int n) {
        switch (n) {
            case 1: return "Sat, 10 Oct 2026";
            case 2: return "Sun, 11 Oct 2026";
            case 3: return "Mon, 12 Oct 2026";
            case 4: return "Tue, 13 Oct 2026";
            case 5: return "Wed, 14 Oct 2026";
            case 6: return "Thu, 15 Oct 2026";
            case 7: return "Fri, 16 Oct 2026";
            case 8: return "Sat, 17 Oct 2026";
            case 9: return "Sun, 18 Oct 2026";
            case 10: return "Mon, 19 Oct 2026";
            case 11: return "Tue, 20 Oct 2026";
            default: return "";
        }
    }


    // === get cinema ===
    public static String getCinema(int n) {
        switch (n) {
            case 1: return "Aeon 1";
            case 2: return "Aeon 2";
            case 3: return "Eden Garden";
            case 4: return "TK Avenue";
            case 5: return "Chip Mong Sensok";
            case 6: return "Chip Mong 271";
            default: return "";
        }
    }


    // === checking user input of the movie selection ===
    public static void selectMovieType() {
        boolean chosen = false;
        while (!chosen) {
            System.out.println("\n-------Movies-------");
            System.out.println("1. Now Showing");
            System.out.println("2. Upcoming");
            System.out.print("Please select (1-2): ");
            int type = readChoice();
            if (type == 1) {
                chosen = selectShowingMovie();
            } else if (type == 2) {
                chosen = selectUpcomingMovie();
            } else {
                System.out.println("Invalid choice. Please try again!");
            }
        }
    }

    // === Movies showing ====
    public static boolean selectShowingMovie() {
        boolean done = false;
        boolean chosen = false;
        while (!done) {
            System.out.println("\n-------Now Showing-------");
            System.out.println("0. Go back");
            for (int i = 1; i <= showingCount; i++) {
                System.out.println(i + ". " + getShowingMovie(i));
            }
            System.out.print("Please select your movie (1-" + showingCount + "): ");
            int movie = readChoice();
            if (movie == 0) {
                done = true;
            } else if (movie >= 1 && movie <= showingCount) {
                BookingState.selectedMovie = getShowingMovie(movie);
                BookingState.selectedDate = "";
                BookingState.isUpcoming = false;
                System.out.println("You selected " + BookingState.selectedMovie);
                chosen = true;
                done = true;
            } else {
                System.out.println("Invalid movie. Please try again!");
            }
        }
        return chosen;
    }
    //
    public static boolean selectUpcomingMovie() {
        boolean done = false;
        boolean chosen = false;

        while (!done) {
            System.out.println("\n-------Upcoming-------");
            System.out.println("0. Go back");
            for (int i = 1; i <= upcomingCount; i++) {
                String title = getUpcomingMovie(i);
                while (title.length() < 22) {
                    title = title + " ";
                }
                System.out.println(i + ". " + title + " | Release: " + getUpcomingDate(i));
            }
            System.out.print("Please select your movie (1-" + upcomingCount + "): ");
            int movie = readChoice();

            if (movie == 0) {
                done = true;
            } else if (movie >= 1 && movie <= upcomingCount) {
                BookingState.selectedMovie = getUpcomingMovie(movie);
                BookingState.selectedDate = getUpcomingDate(movie);
                BookingState.isUpcoming = true;
                System.out.println("You selected " + BookingState.selectedMovie + " | Release: " + BookingState.selectedDate);
                chosen = true;
                done = true;
            } else {
                System.out.println("Invalid movie. Please try again!");
            }
        }
        return chosen;
    }

    public static void displayCinemas() {
        System.out.println("\n-------Cinema Location-------");
        System.out.println("0. Go back");
        for (int i = 1; i <= cinemaCount; i++) {
            System.out.println(i + ". " + getCinema(i));
        }
    }

    public static void selectCinema() {
        boolean done = false;

        while (!done) {
            displayCinemas();
            System.out.print("Please select your cinema (1-" + cinemaCount + "): ");
            int cinema = readChoice();

            if (cinema == 0) {
                boolean chosen = BookingState.isUpcoming ? selectUpcomingMovie() : selectShowingMovie();
                if (!chosen) {
                    selectMovieType();
                }
            } else if (cinema >= 1 && cinema <= cinemaCount) {
                BookingState.selectedCinema = getCinema(cinema);
                System.out.println("You selected " + BookingState.selectedCinema);
                done = true;
            } else {
                System.out.println("Invalid cinema. Please try again!");
            }
        }
    }

    public static void selectDate() {
        boolean done = false;
        while (!done) {
            if (BookingState.isUpcoming) {
                System.out.println("\nDate: " + BookingState.selectedDate + " (release date)");
                done = true;
            } else {
                int total = showingDays + 1;
                System.out.println("\n-------Date-------");
                System.out.println("Please select date to book Movie's Tickets");
                System.out.println("0. Go back");
                for (int i = 1; i <= total; i++) {
                    String date = getShowingDate(i);
                    if (i == 1) {
                        date = date;
                    }
                    System.out.println(i + ". " + date);
                }
                System.out.print("Please select your date (1-" + total + "): ");
                int day = readChoice();
                if (day == 0) {
                    selectCinema();
                } else if (day >= 1 && day <= total) {
                    BookingState.selectedDate = getShowingDate(day);
                    System.out.println("You selected " + BookingState.selectedDate);
                    done = true;
                } else {
                    System.out.println("Invalid date. Please try again!");
                }
            }
        }
    }

    public static void displayRecipt() {
        System.out.println("You have selected: " + BookingState.selectedMovie + " | " + BookingState.selectedCinema + " | " + BookingState.selectedDate);
    }
}