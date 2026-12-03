# CineBook — Simple Cinema Booking Management System

A clean, beginner-friendly **Cinema Ticket Booking Management System** designed for a four-member university Java programming team. The project demonstrates core **Java 21 Object-Oriented Programming (OOP)**, **CRUD operations**, **relational database design (PostgreSQL)**, and **input validation** paired with a modern dark-cinema **React + Tailwind CSS** user interface.

---

## Table of Contents

1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Technology Stack](#2-technology-stack)
3. [Features by Portal](#3-features-by-portal)
4. [Project Directory Structure](#4-project-directory-structure)
5. [Database Design (8 Tables & ERD)](#5-database-design-8-tables--erd)
6. [Business Rules & Validation Rules](#6-business-rules--validation-rules)
7. [Java OOP Concepts Used](#7-java-oop-concepts-used)
8. [REST API Reference](#8-rest-api-reference)
9. [Getting Started (Setup & Run Guide)](#9-getting-started-setup--run-guide)
10. [Demo Accounts & Seeded Data](#10-demo-accounts--seeded-data)
11. [UI Theme & Seat Color System](#11-ui-theme--seat-color-system)
12. [Four-Member Team Division](#12-four-member-team-division)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. System Overview & Architecture

CineBook serves **both** frontend portals and the REST API from a single Spring Boot server on port `8080` (with optional Vite hot-reload dev servers during UI development):

```mermaid
flowchart LR
    Browser["Web Browser"]
    subgraph SpringBoot["Spring Boot Server (:8080)"]
        CustomerSPA["Customer Portal (/customer/*)"]
        AdminSPA["Admin Console (/admin/*)"]
        RestAPI["REST Controllers (/api/*)"]
        Services["Java Services (OOP + Business Rules)"]
    end
    NeonDB[("PostgreSQL Database (8 Tables)")]

    Browser --> CustomerSPA
    Browser --> AdminSPA
    CustomerSPA --> RestAPI
    AdminSPA --> RestAPI
    RestAPI --> Services
    Services --> NeonDB
```

- **Root Redirect (`/`):** Automatically redirects to `/customer/`.
- **Customer Portal (`/customer/`):** Browse movies, inspect showtimes, select multiple seats interactively, review booking summary, print receipts, and manage/cancel reservations.
- **Admin Console (`/admin/`):** View dashboard KPIs, manage movies, cinema branches, halls (`2D` / `3D` / `VIP`), showtimes, customer bookings, and registered users.
- **Intentionally Simple Scope:** No payment gateways, no snacks/addons, no complex analytics charts, no JWT/Spring Security filter chains, and no visual hall builder—keeping every class readable for first-year Java students.

---

## 2. Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Language | **Java (OpenJDK)** | `21` | Core OOP entities, services, records, enums |
| Backend Framework | **Spring Boot** | `4.2.0` | REST API (`spring-boot-starter-webmvc`) & static SPA hosting |
| Persistence | **Spring Data JPA / Hibernate** | `4.2.0` | ORM mapping, repositories, transactions, JDBC batching |
| Validation | **Jakarta Bean Validation** | `3.1` | `@NotBlank`, `@Email`, `@Size`, `@DecimalMin`, `@Pattern` |
| Password Hashing | **Spring Security Crypto** | `BCrypt` | One-way `BCryptPasswordEncoder` password hashing (no security filters) |
| Database | **PostgreSQL (Neon / Local)** | `16+` | 8 normalized relational tables with foreign keys & unique constraints |
| Build Tool | **Gradle Wrapper (`./gradlew`)** | `9.9.3` | Reproducible compilation, resource bundling, and JUnit 5 tests |
| Frontend | **React + React Router + Vite** | `19` / `7` / `6` | Separate Customer (`user-frontend`) and Admin (`admin-frontend`) SPAs |
| Styling & Icons | **Tailwind CSS + Lucide React** | `4.x` | Dark cinema theme, responsive layouts, print-ready ticket receipts |

---

## 3. Features by Portal

### 3.1 Customer Portal (`/customer`)

| # | Page / Section | Route | Key Capabilities |
|---|---|---|---|
| 1 | **Home Page** | `/customer/` | Featured premiere spotlight, 3-poster showcase, 3-step booking guide, hall pricing badge (`2D $5 · 3D $7 · VIP $12`), *Now Showing* & *Coming Soon* grids |
| 2 | **Movie Catalog** | `/customer/movies` | Poster cards, live search by title or genre, status filter tabs (`All`, `Now Showing`, `Upcoming`) with counts, 1-click `Reset Filters` |
| 3 | **Movie Details** | `/customer/movies/:id` | High-resolution poster, genre, duration, release date, synopsis, upcoming screening count, playing cinema branch tags, `Select Showtime & Seats` CTA |
| 4 | **Booking Process** | `/customer/book/:movieId` | Step 1: Cinema branch → Step 2: Date → Step 3: Showtime & Hall type → Step 4: Interactive curved-screen seat grid (up to 8 seats, live price total, draft state preservation) |
| 5 | **Booking Summary** | `/customer/book/summary` | Full breakdown (movie, branch, date/time, hall type, selected seat labels, unit × quantity, total price), `Edit Seats` back-link, `Confirm Booking`, or `Cancel Booking` confirmation dialog |
| 6 | **Booking Receipt** | `/customer/receipt/:id` | Generated booking code (`BK1001+`), `CONFIRMED` / `CANCELLED` badge, perforated cinema ticket stub with barcode motif, `window.print()` print stylesheet |
| 7 | **My Bookings** | `/customer/my-bookings` | Customer booking history with movie poster thumbnails, status filter (`All`, `Confirmed`, `Cancelled`), `Receipt` viewer, and `Cancel` button for future confirmed showtimes |
| 8 | **Authentication** | `/customer/login`, `/customer/register` | Customer registration (confirm-password check), login/logout, password show/hide toggle, inline field errors, 1-click Demo Customer `Autofill` |

### 3.2 Admin Console (`/admin`)

| # | Page / Section | Route | Key Capabilities |
|---|---|---|---|
| 1 | **Admin Login** | `/admin/login` | Admin role verification (`Role.ADMIN`), inline validation, password visibility toggle, 1-click Demo Admin `Autofill` |
| 2 | **Dashboard** | `/admin` | 4 KPI cards (**Total Movies**, **Total Customers**, **Total Bookings**, **Total Revenue** from confirmed bookings), quick navigation cards, Latest Bookings table |
| 3 | **Movie Management** | `/admin/movies` | Add, edit, delete, and search movies; poster thumbnails in table; genre preset chips; live poster preview inside modal |
| 4 | **Cinema & Hall Management** | `/admin/cinemas` | Add/delete cinema branches; add/delete halls (`2D`, `3D`, `VIP`) with automatic default pricing and automatic seat generation (`24` or `8` seats); confirmation dialogs |
| 5 | **Showtime Management** | `/admin/showtimes` | Schedule, edit, delete, and filter showtimes; assigns Movie + Cinema Hall + future Date + Start Time; blocks past times and hall schedule collisions |
| 6 | **Booking Management** | `/admin/bookings` | View all customer bookings, filter by status (`ALL`, `CONFIRMED`, `CANCELLED`) or search by code/customer/movie, inspect booking details modal, cancel active bookings |
| 7 | **Customer Management** | `/admin/customers` | View all registered `USER` accounts (ID, name, email, registration date) with live search |

---

## 4. Project Directory Structure

```text
cinema-booking-system/
├── build-portals.sh                         # Compiles both React SPAs into backend static resources
├── README.md                                # Project documentation
│
├── backend/                                 # Spring Boot 4.2 + Java 21 Backend
│   ├── build.gradle                         # Gradle dependencies & Java 21 toolchain
│   ├── .env.example                         # Database & port environment variable template
│   └── src/
│       ├── main/
│       │   ├── java/com/cinema/booking/
│       │   │   ├── CinemaApplication.java   # Main @SpringBootApplication entry point
│       │   │   ├── config/
│       │   │   │   ├── CorsConfig.java      # CORS rules for local Vite dev servers (:5173, :5174)
│       │   │   │   ├── DataInitializer.java # Seeds demo users, 4 movies, 3 cinemas, 9 halls, seats, showtimes
│       │   │   │   └── PortalConfig.java    # SPA history-routing resolver for /customer/** and /admin/**
│       │   │   ├── controller/
│       │   │   │   ├── AdminController.java       # Dashboard KPIs, customer list, admin booking list/cancel
│       │   │   │   ├── AuthController.java        # Register, login, logout
│       │   │   │   ├── BookingController.java     # Create booking, my bookings, receipt, cancel booking
│       │   │   │   ├── CinemaHallController.java  # Cinema & Hall CRUD
│       │   │   │   ├── MovieController.java       # Movie CRUD & search/status filters
│       │   │   │   ├── PortalController.java      # Redirects / -> /customer/ and forwards SPA roots
│       │   │   │   └── ShowtimeController.java    # Showtime CRUD & per-showtime seat availability map
│       │   │   ├── dto/
│       │   │   │   ├── ApiResponse.java           # Standard { success, message, data } JSON wrapper
│       │   │   │   └── CinemaDtos.java            # Request/response Java records + Jakarta validation annotations
│       │   │   ├── entity/
│       │   │   │   ├── User.java, Role.java       # Customer (USER) & Admin (ADMIN) accounts
│       │   │   │   ├── Movie.java, MovieStatus.java
│       │   │   │   ├── Cinema.java, Hall.java, HallType.java, Seat.java
│       │   │   │   ├── Showtime.java
│       │   │   │   └── Booking.java, BookingSeat.java, BookingStatus.java
│       │   │   ├── exception/
│       │   │   │   ├── AppException.java          # Custom HTTP status exception
│       │   │   │   └── GlobalExceptionHandler.java# Clean 400/401/403/404/409 JSON error responses
│       │   │   ├── repository/                    # 8 Spring Data JPA repositories
│       │   │   └── service/
│       │   │       ├── AuthService.java           # Registration, BCrypt login, X-User-Id header checks
│       │   │       ├── CatalogService.java        # Movies, Cinemas, Halls & automatic Seat generation
│       │   │       ├── ShowtimeService.java       # Showtime CRUD, future-time check, seat status mapping
│       │   │       └── BookingService.java        # Multi-seat booking, price calculation, cancellation & dashboard
│       │   └── resources/
│       │       ├── application.properties         # Datasource, Hibernate, HikariCP, and CORS settings
│       │       └── static/
│       │           ├── customer/                  # Built output of user-frontend (generated by build-portals.sh)
│       │           └── admin/                     # Built output of admin-frontend (generated by build-portals.sh)
│       └── test/java/com/cinema/booking/
│           └── CinemaApplicationTests.java        # JUnit 5 context & 8-table schema verification test
│
├── user-frontend/                           # Customer React 19 + Tailwind v4 SPA (Vite dev :5174)
│   └── src/
│       ├── api/                             # Axios client (X-User-Id header) + endpoint wrappers
│       ├── components/                      # Navbar, Footer, MovieCard/MoviePoster, SeatGrid, ConfirmDialog, Spinner
│       ├── context/                         # AuthContext, BookingContext (sessionStorage draft), ToastContext
│       ├── pages/                           # Home, Movies, MovieDetails, BookTicket, BookingSummary, Receipt, MyBookings, Login, Register
│       └── utils/format.js                  # Currency, friendly dates, 12-hour AM/PM time, email validator
│
└── admin-frontend/                          # Admin React 19 + Tailwind v4 SPA (Vite dev :5173)
    └── src/
        ├── api/                             # Axios client (X-User-Id header) + admin/catalog endpoint wrappers
        ├── components/                      # AdminLayout, Sidebar, Topbar, StatCard, Modal, FormField, Badge, ConfirmDialog
        ├── context/                         # AuthContext, ToastContext
        └── pages/                           # Login, Dashboard, Movies, Cinemas, Showtimes, Bookings, Customers
```

---

## 5. Database Design (8 Tables & ERD)

The PostgreSQL schema contains **8 normalized tables** (`users`, `movies`, `cinemas`, `halls`, `seats`, `showtimes`, `bookings`, `booking_seats`):

```mermaid
erDiagram
    users ||--o{ bookings : "makes"
    movies ||--o{ showtimes : "scheduled in"
    cinemas ||--o{ halls : "contains"
    halls ||--o{ seats : "has layout"
    halls ||--o{ showtimes : "hosts"
    showtimes ||--o{ bookings : "reserved for"
    bookings ||--o{ booking_seats : "locks"
    showtimes ||--o{ booking_seats : "scopes"
    seats ||--o{ booking_seats : "assigned to"

    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        varchar role "USER | ADMIN"
        timestamp created_at
    }
    movies {
        bigint id PK
        varchar title
        varchar genre
        text description
        int duration_min
        varchar poster_url
        varchar status "NOW_SHOWING | UPCOMING"
        date release_date
    }
    cinemas {
        bigint id PK
        varchar name UK
        varchar address
    }
    halls {
        bigint id PK
        bigint cinema_id FK
        varchar name
        varchar type "TWO_D | THREE_D | VIP"
        double ticket_price
    }
    seats {
        bigint id PK
        bigint hall_id FK
        varchar seat_label "A1-D6 or V1-V8"
    }
    showtimes {
        bigint id PK
        bigint movie_id FK
        bigint hall_id FK
        date show_date
        time start_time
    }
    bookings {
        bigint id PK
        bigint user_id FK
        bigint showtime_id FK
        varchar seat_labels "Snapshot e.g. A1, A2"
        int ticket_quantity
        double ticket_price
        double total_price
        varchar status "CONFIRMED | CANCELLED"
        timestamp created_at
    }
    booking_seats {
        bigint id PK
        bigint booking_id FK
        bigint showtime_id FK
        bigint seat_id FK
    }
```

### Key Database Constraints

| Table | Constraint | Purpose |
|---|---|---|
| `users` | `UNIQUE (email)` | Prevents duplicate account registrations |
| `cinemas` | `UNIQUE (name)` | Prevents duplicate cinema branch names |
| `halls` | `UNIQUE (cinema_id, name)` | Prevents two halls with the same name inside one branch |
| `seats` | `UNIQUE (hall_id, seat_label)` | Guarantees unique seat codes (`A1`–`D6`, `V1`–`V8`) per hall |
| `showtimes` | `UNIQUE (hall_id, show_date, start_time)` | Prevents double-scheduling a hall at the same date and time |
| `booking_seats` | `UNIQUE (showtime_id, seat_id)` | Database-level lock preventing double-booking of the same seat |

---

## 6. Business Rules & Validation Rules

### Essential Business Rules
1. **Multiple Bookings & Seats:** One customer can create multiple bookings and select **1 to 8 available seats** per booking.
2. **Automatic Hall Seat Generation:**
   - `2D` (default `$5.00`) and `3D` (default `$7.00`) halls automatically generate **24 seats** (`4 rows × 6 columns`: `A1–A6`, `B1–B6`, `C1–C6`, `D1–D6`).
   - `VIP` (default `$12.00`) halls automatically generate **8 luxury seats** (`2 rows × 4 columns`: `V1–V8`).
3. **Automatic Price Calculation:** `totalPrice = hall.ticketPrice × selectedSeats.size()` is computed on the server (never trusted from the client).
4. **No Double-Booking:** Already-booked seats appear **red** in the UI and are rejected with `409 Conflict` on the server + enforced by `UNIQUE(showtime_id, seat_id)`.
5. **Seat Release on Cancellation:** Cancelling a `CONFIRMED` booking marks `bookings.status = 'CANCELLED'` (preserving `seat_labels` for receipt/history) and deletes its `booking_seats` rows so those seats turn **green** immediately for other customers.
6. **Future Showtimes Only:** Customers cannot book showtimes that have already started, and admins cannot schedule showtimes in the past.
7. **Referential Safety:** Movies, halls, or cinemas with active dependent records cannot be accidentally deleted without clearing dependencies first.

### Client & Server Validation Summary

| Section | Validated Fields & Rules |
|---|---|
| **Register & Login** | Name `2–100` chars; valid `@Email` (`≤150` chars); password `6–100` chars; client confirm-password match |
| **Movies** | Title `2–200` chars; Genre `2–100` chars; Duration `1–500` minutes; Poster URL optional or `http(s)://...`; Description `≤2000` chars |
| **Cinemas & Halls** | Cinema name `2–100` chars (unique); Address `5–255` chars; Hall name `2–50` chars (unique per branch); Ticket price `$0.50–$500.00` |
| **Showtimes** | Movie & Hall required; `LocalDateTime.of(showDate, startTime)` must be in the future; unique `(hallId, showDate, startTime)` |
| **Bookings** | Authenticated user required; `1–8` seats required; all seats must belong to the showtime's hall and be unbooked |

---

## 7. Java OOP Concepts Used

The backend is intentionally written using clean, foundational Java constructs so every team member can explain the code during lab defense:

- **Classes, Objects & Constructors:** Entity classes (`User`, `Movie`, `Cinema`, `Hall`, `Seat`, `Showtime`, `Booking`, `BookingSeat`) with parameterized constructors.
- **Encapsulation:** `private` fields accessed and mutated through clear `public` getters and setters.
- **Enums with `switch` Statements:** `HallType.java` uses a `switch` statement (`TWO_D`, `THREE_D`, `VIP`) to return default hall pricing (`$5.00`, `$7.00`, `$12.00`).
- **Loops & `ArrayList`:** Nested `for` loops + `ArrayList<Seat>` generate `A1–D6` and `V1–V8` hall seats in `CatalogService` / `DataInitializer` and compute revenue totals in `BookingService`.
- **Conditional Logic (`if / else`):** Role checks, duplicate checks, past-showtime guards, and seat-ownership checks across all four services.
- **Java Records (DTOs):** Concise, immutable request/response data carriers in `CinemaDtos.java` and `ApiResponse.java`.
- **Chapter 12 Java File I/O (`FileStorageService.java`):** Uses `java.io.File`, `java.util.Scanner`, `java.io.FileWriter`, `java.io.PrintWriter`, `try-catch`, and fixed-size Java arrays (`userEmails[]`, `movieTitles[]`, `bookingCodes[]`, etc.) to manage:
  1. `data/users.csv` — saves registered customer accounts (`FileWriter(..., true)` + `PrintWriter`) and loads them into arrays on startup without duplicates.
  2. `data/movies.csv` — saves movie catalog updates and loads movie records into arrays on startup.
  3. `data/bookings.csv` — appends every confirmed booking (`BookingID,Customer,Movie,Cinema,Date,Showtime,Hall,Seats,Quantity,TicketPrice,TotalPrice,Status`), preserves transaction history across restarts, updates cancelled bookings to `CANCELLED` without deleting them, and frees cancelled seats immediately.
  4. `receipts/BKxxxx.txt` — automatically writes a formatted text receipt per booking (e.g., `receipts/BK1001.txt`) and reads it back via `Scanner`.

---

## 8. REST API Reference

All API responses use a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Movies loaded",
  "data": []
}
```

> **Simple School-Project Auth Header:** Authenticated endpoints read `X-User-Id: <userId>` (returned at `/api/auth/login` or `/api/auth/register`). Admin endpoints additionally verify `user.getRole() == Role.ADMIN`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `USER` customer account (`201 Created`) |
| `POST` | `/api/auth/login` | Public | Authenticate email + password via `BCrypt` |
| `POST` | `/api/auth/logout` | Public | Stateless logout acknowledgment |
| `GET` | `/api/movies` | Public | List movies (optional `?search=` and `?status=NOW_SHOWING\|UPCOMING`) |
| `GET` | `/api/movies/{id}` | Public | Get single movie details |
| `POST` | `/api/movies` | Admin | Add a new movie |
| `PUT` | `/api/movies/{id}` | Admin | Edit an existing movie |
| `DELETE` | `/api/movies/{id}` | Admin | Delete a movie (if no showtimes depend on it) |
| `GET` | `/api/cinemas` | Public | List all cinema branches |
| `POST` | `/api/cinemas` | Admin | Add a cinema branch |
| `DELETE` | `/api/cinemas/{id}` | Admin | Delete a cinema branch |
| `GET` | `/api/halls` | Public | List halls (optional `?cinemaId=`) |
| `POST` | `/api/halls` | Admin | Add a hall (`2D`, `3D`, `VIP`) & auto-generate its seats |
| `DELETE` | `/api/halls/{id}` | Admin | Delete a hall |
| `GET` | `/api/showtimes` | Public | List all scheduled showtimes |
| `GET` | `/api/showtimes/movie/{movieId}` | Public | List showtimes for a specific movie |
| `GET` | `/api/showtimes/{id}` | Public | Get single showtime metadata |
| `GET` | `/api/showtimes/{id}/seats` | Public | Get seat layout with real-time `available` boolean per seat |
| `POST` | `/api/showtimes` | Admin | Schedule a future showtime |
| `PUT` | `/api/showtimes/{id}` | Admin | Update a showtime |
| `DELETE` | `/api/showtimes/{id}` | Admin | Delete a showtime |
| `POST` | `/api/bookings` | User/Admin | Reserve `1–8` seats for a future showtime (`201 Created`) |
| `GET` | `/api/bookings/my-bookings` | User/Admin | List current customer's booking history |
| `GET` | `/api/bookings/{id}` | Owner/Admin | Fetch booking receipt details (`BK1001+`) |
| `GET` | `/api/bookings/{id}/receipt-txt` | Owner/Admin | Read plain-text receipt file (`receipts/BKxxxx.txt`) via `Scanner` |
| `PATCH` | `/api/bookings/{id}/cancel` | Owner/Admin | Cancel a future confirmed booking, update `bookings.csv`, & release seats |
| `GET` | `/api/admin/dashboard` | Admin | Get `totalMovies`, `totalCustomers`, `totalBookings`, `totalRevenue` |
| `GET` | `/api/admin/customers` | Admin | List all registered customer accounts |
| `GET` | `/api/admin/bookings` | Admin | List all bookings across all customers |
| `PATCH` | `/api/admin/bookings/{id}/cancel` | Admin | Admin-cancel any confirmed booking & release seats |

---

## 9. Getting Started (Setup & Run Guide)

### Prerequisites
- **Java 21+** (`java -version`)
- **Node.js 20+** and **npm 10+** (`node -v && npm -v`)
- **PostgreSQL 16+** (local PostgreSQL or a free [Neon](https://neon.tech) serverless PostgreSQL database)

### Step 1 — Configure Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your PostgreSQL credentials:

```bash
cp backend/.env.example backend/.env
```

```ini
DB_URL=jdbc:postgresql://<your-host>/neondb?sslmode=require
DB_USERNAME=neondb_owner
DB_PASSWORD=<your-password>
SERVER_PORT=8080
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
```

*(Note: `backend/.env` is git-ignored so database credentials are never committed.)*

### Step 2 — Mode A: Run Everything on One Port (`:8080`, Recommended)

Build both React portals into Spring Boot's static folder and start the backend:

```bash
# Install frontend dependencies once
(cd user-frontend && npm install)
(cd admin-frontend && npm install)

# Build Customer + Admin SPAs into backend/src/main/resources/static/{customer,admin}
./build-portals.sh

# Start Spring Boot on http://localhost:8080
cd backend && ./gradlew bootRun
```

Open in your browser:
- **Customer Portal:** http://localhost:8080/customer/
- **Admin Console:** http://localhost:8080/admin/

### Step 3 — Mode B: Frontend Hot-Reload Development (Optional)

If you are actively editing React components and want instant HMR, run the backend on `:8080` and either Vite dev server (both proxy `/api` to `http://localhost:8080`):

```bash
# Terminal 1 — Backend API (:8080)
cd backend && ./gradlew bootRun

# Terminal 2 — Customer Portal HMR (:5174)
cd user-frontend && npm run dev

# Terminal 3 — Admin Console HMR (:5173)
cd admin-frontend && npm run dev
```

### Step 4 — Run Automated JUnit Tests

```bash
cd backend && ./gradlew test
```

### Optional — Share Live Demo Publicly via Cloudflare Tunnel

Because Customer, Admin, and `/api` all run on port `8080`, a single tunnel shares the entire project:

```bash
cloudflared tunnel --url http://localhost:8080
```

---

## 10. Demo Accounts & Seeded Data

On startup, `DataInitializer.java` automatically seeds sample records if the database is empty (both Login pages also include a **1-click `Autofill`** button):

| Role | Name | Email | Password | Portal URL |
|---|---|---|---|---|
| `ADMIN` | System Admin | `admin@cinema.com` | `Admin123!` | http://localhost:8080/admin/login |
| `USER` | Demo Customer | `customer@cinema.com` | `Customer123!` | http://localhost:8080/customer/login |

**Seeded Catalog:**
- **4 Movies (with TMDB Theatrical Posters):** *Avengers: Doomsday* (`NOW_SHOWING`), *Spider-Man* (`NOW_SHOWING`), *Inside Out 2* (`NOW_SHOWING`), *Dune: Part Three* (`UPCOMING`).
- **3 Cinema Branches:** *Aeon Mall 1*, *Aeon Mall 2*, *Chip Mong Mega Mall*.
- **9 Halls & 168 Seats:** Each branch has `Hall 1 (2D - $5.00, 24 seats)`, `Hall 2 (3D - $7.00, 24 seats)`, and `Hall 3 (VIP - $12.00, 8 seats)`.
- **72 Upcoming Showtimes:** Scheduled across tomorrow and the following day (`10:00`, `13:00`, `16:00`, `19:00`).

---

## 11. UI Theme & Seat Color System

| Token / Element | Hex Color | Usage |
|---|---|---|
| Primary Background | `#101014` | Page backdrop with subtle radial cinema glow |
| Elevated Surface | `#202027` | Movie cards, modals, forms, ticket receipt stub |
| Primary Accent | `#E50914` | Cinema red CTA buttons, active states, **Booked** seats |
| Available Seat | `#22c55e` (Green) | Open seat ready to select |
| Selected Seat | `#facc15` (Yellow) | Seat currently picked by the customer |
| Booked Seat | `#E50914` (Red) | Reserved seat (locked against selection) |

---

## 12. Four-Member Team Division

The codebase is modularized into four equal vertical slices so four students can develop, test, and present independently:

| Team Member | Domain Ownership | Backend Files | Frontend Files |
|---|---|---|---|
| **Member 1** | **Authentication & Customer Accounts** | `User.java`, `Role.java`, `UserRepository.java`, `AuthService.java`, `AuthController.java` | Customer `LoginPage.jsx`, `RegisterPage.jsx`, `AuthContext.jsx`; Admin `LoginPage.jsx`, `CustomersPage.jsx` |
| **Member 2** | **Movies, Cinemas, Halls & Seat Generation** | `Movie.java`, `MovieStatus.java`, `Cinema.java`, `Hall.java`, `HallType.java`, `Seat.java`, `CatalogService.java`, `MovieController.java`, `CinemaHallController.java` | Customer `HomePage.jsx`, `MoviesPage.jsx`, `MovieDetailsPage.jsx`, `MovieCard.jsx`; Admin `MoviesPage.jsx`, `CinemasPage.jsx` |
| **Member 3** | **Showtime Scheduling & Interactive Seat Map** | `Showtime.java`, `ShowtimeRepository.java`, `ShowtimeService.java`, `ShowtimeController.java` | Customer `BookTicketPage.jsx`, `SeatGrid.jsx`; Admin `ShowtimesPage.jsx` |
| **Member 4** | **Bookings, Receipts, Cancellation & Dashboard** | `Booking.java`, `BookingSeat.java`, `BookingStatus.java`, `BookingService.java`, `BookingController.java`, `AdminController.java` | Customer `BookingSummaryPage.jsx`, `ReceiptPage.jsx`, `MyBookingsPage.jsx`, `BookingContext.jsx`; Admin `DashboardPage.jsx`, `BookingsPage.jsx` |

---

## 13. Troubleshooting

- **Port `8080` already in use:** Run `lsof -tiTCP:8080 -sTCP:LISTEN | xargs kill` or change `SERVER_PORT` in `backend/.env`.
- **Frontend UI edits not appearing on `:8080`:** Re-run `./build-portals.sh` from the repository root (it rebuilds both Vite apps and hot-syncs `backend/build/resources/main/static/`) and hard-refresh your browser (`Cmd+Shift+R` / `Ctrl+Shift+R`).
- **Database connection timeout on startup:** Verify `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in `backend/.env` and ensure `?sslmode=require` is appended when connecting to Neon PostgreSQL.
