# Cinema Booking UI – Design & Java Module Guide

Prototype: run `./gradlew bootRun`, open http://localhost:8080

Files:
- `src/main/resources/static/index.html`: all screens
- `src/main/resources/static/css/styles.css`: theme and layout
- `src/main/resources/static/js/app.js`: booking logic (sections match the Java modules below)

## 1. Theme

| Token | Value | Use |
|---|---|---|
| Background | `#101014` | Window / page |
| Primary | `#E50914` | Buttons, selected date/time, booked seats |
| Secondary | `#202027` | Cards, panels |
| Text | `#FFFFFF` / `#A1A1AA` | Main / muted text |
| Available seat | `#22C55E` | Green |
| Booked seat | `#E50914` | Red |
| Selected seat | `#FACC15` | Yellow |

Swing hint: `new Color(0x10,0x10,0x14)`, `new Color(0xE5,0x09,0x14)`, `new Color(0x20,0x20,0x27)`.

## 2. Screen Flow

```mermaid
flowchart LR
  Home --> Movie --> Location --> Showtime --> Hall --> Seats --> Confirm
  Confirm -->|Confirm| Receipt --> Home
  Confirm -->|Cancel| Home
  Home -->|View Movies| Movie
  Home -->|Exit| Exit
```

Java Swing: use one `JFrame` with a `CardLayout`; each screen is one `JPanel` card.

## 3. Team Split (4 members)

| Member | Java class | Screens | Key logic |
|---|---|---|---|
| 1 | `MovieAndLocation` | Home, Movies, Location | Movie list, location list |
| 2 | `HallAndSnacks` | Showtime, Hall | Dates, showtimes, hall prices (2D \$5, 3D \$7, VIP \$12) |
| 3 | `SeatSelector` | Seats | 4×6 grid (2D/3D), 2×4 grid (VIP), booked check, multi-select |
| 4 | `ReceiptDisplay` | Summary, Confirm, Receipt | Total = price × seats, Booking ID `BK1001+` |
| Shared | `BookingState`, `Main` | Navigation | Holds current selection, switches cards |

## 4. Shared Data Model

```java
public class BookingState {
    String movie;
    String location;
    String date;
    String showtime;
    String hallName;      // "Hall 2"
    String hallType;      // "3D"
    double ticketPrice;   // 7.00
    List<String> seats = new ArrayList<>();

    double getTotal() { return ticketPrice * seats.size(); }
}
```

## 5. Seat Rules

- 2D/3D halls: rows `A–D`, columns `1–6` (`A1 … D6`)
- VIP hall: `V1 … V8` (2 rows × 4)
- Click a booked seat → show `This seat is already booked. Please select another seat.`
- Click an available seat → turn it yellow and add it to `seats`
- Click a selected seat again → back to green and remove it from `seats`

```java
void onSeatClick(JButton btn, String seatId) {
    if (bookedSeats.contains(seatId)) {
        JOptionPane.showMessageDialog(this, "This seat is already booked. Please select another seat.");
        return;
    }
    if (state.seats.contains(seatId)) {
        state.seats.remove(seatId);
        btn.setBackground(GREEN);
    } else {
        state.seats.add(seatId);
        btn.setBackground(YELLOW);
    }
    updateSummary();
}
```

## 6. Validation Messages

| When | Message |
|---|---|
| Continue without date | `Please select a date.` |
| Continue without showtime | `Please select a showtime.` |
| Continue without seats | `Please select at least one seat.` |
| Booked seat clicked | `This seat is already booked. Please select another seat.` |
| Cancel booking | `Cancel Booking?` dialog → back to main menu |
