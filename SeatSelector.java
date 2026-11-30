import java.util.Scanner;

public class SeatSelector {
    static Scanner input = new Scanner(System.in);

    public static String selectSeat(String selectedHall) {
        String vipLayout = "V1  V2      V3  V4\nV5  V6      V7  V8\nV9  V10     V11 V12\n";
        String twoDLayout = "A1  A2  A3      A4  A5  A6\nB1  B2  B3      B4  B5  B6\nC1  C2  C3      C4  C5  C6\nD1  D2  D3      D4  D5  D6\nE1  E2  E3      E4  E5  E6\n";
        String threeDLayout = "F1  F2  F3  F4      F5  F6  F7  F8\nG1  G2  G3  G4      G5  G6  G7  G8\nH1  H2  H3  H4      H5  H6  H7  H8\nI1  I2  I3  I4      I5  I6  I7  I8\n";
        String imaxLayout = "J1  J2  J3  J4      J5  J6  J7  J8      J9  J10  J11  J12\nK1  K2  K3  K4      K5  K6  K7  K8      K9  K10  K11  K12\nL1  L2  L3  L4      L5  L6  L7  L8      L9  L10  L11  L12\nM1  M2  M3  M4      M5  M6  M7  M8      M9  M10  M11  M12\nN1  N2  N3  N4      N5  N6  N7  N8      N9  N10  N11  N12\n";
        String screenXLayout = "O1  O2  O3      O4  O5  O6  O7      O8  O9  O10\nP1  P2  P3      P4  P5  P6  P7      P8  P9  P10\nQ1  Q2  Q3      Q4  Q5  Q6  Q7      Q8  Q9  Q10\nR1  R2  R3      R4  R5  R6  R7      R8  R9  R10\n";

        String selectedLayout = "";
        switch (selectedHall) {
            case "VIP": selectedLayout = vipLayout; break;
            case "2D": selectedLayout = twoDLayout; break;
            case "3D": selectedLayout = threeDLayout; break;
            case "IMAX": selectedLayout = imaxLayout; break;
            case "ScreenX": selectedLayout = screenXLayout; break;
        }

        System.out.println("\n============= [ SCREEN ] =============");
        System.out.println("      (Front of " + selectedHall + " Theater)\n");
        System.out.print(selectedLayout);
        System.out.println("======================================\n");

        String seat = "";
        boolean isSeatValid = false;

        while (!isSeatValid) {
            System.out.print("Please type the name of the seat you want: ");
            seat = input.nextLine().trim().toUpperCase();

            if (!seat.isEmpty() && (selectedLayout.contains(" " + seat + " ") ||
                    selectedLayout.contains("\n" + seat + " ") ||
                    selectedLayout.startsWith(seat + " ") || selectedLayout.contains(" "+ seat + "\n"))) {
                isSeatValid = true;
            } else {
                System.out.println("You typed it wrong or that seat doesn't exist. Please try again.\n");
            }
        }

        return seat;
    }
}