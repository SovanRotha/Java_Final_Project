# Simple Cinema Booking Management System

Beginner-friendly university project built with **Java 21 + Spring Boot** and two clean **React + Tailwind** portals (`/customer` and `/admin`) sharing a PostgreSQL database.

```text
Java final/
├── backend/          Spring Boot REST API + static portal host  → http://localhost:8080
├── user-frontend/    Customer Portal (8 pages)                  → http://localhost:8080/customer
└── admin-frontend/   Admin Portal (7 pages)                     → http://localhost:8080/admin
```

## Quick Start

```bash
./build-portals.sh
cd backend && ./gradlew bootRun
```

Open:
- **Customer Portal:** `http://localhost:8080/customer`
- **Admin Portal:** `http://localhost:8080/admin`

## Demo Accounts

| Role  | Email                 | Password       | Portal      |
|-------|-----------------------|----------------|-------------|
| ADMIN | `admin@cinema.com`    | `Admin123!`    | `/admin`    |
| USER  | `customer@cinema.com` | `Customer123!` | `/customer` |

## Database Tables (8 Tables)

1. `users`
2. `movies`
3. `cinemas`
4. `halls` (`2D` $5, `3D` $7, `VIP` $12)
5. `seats` (`A1–D6` for 2D/3D, `V1–V8` for VIP)
6. `showtimes`
7. `bookings`
8. `booking_seats`

## Four-Member Team Split

1. **Member 1 (Auth & Customers):** `User`, `AuthService`, `AuthController`, Login/Register & Admin Customers pages.
2. **Member 2 (Movies, Cinemas & Halls):** `Movie`, `Cinema`, `Hall`, `Seat`, `CatalogService`, `MovieController`, `CinemaHallController`, Movies & Cinemas/Halls pages.
3. **Member 3 (Showtimes & Seats):** `Showtime`, `ShowtimeService`, `ShowtimeController`, `SeatGrid`, `BookTicketPage`, Admin Showtimes page.
4. **Member 4 (Bookings, Receipt & Dashboard):** `Booking`, `BookingSeat`, `BookingService`, `BookingController`, `AdminController`, Summary/Receipt/My Bookings & Admin Dashboard/Bookings pages.
