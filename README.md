# Cinema Booking Management System

University project: Spring Boot REST API + two separate React frontends sharing one PostgreSQL (Neon) database.

```text
Java final/
├── backend/          Spring Boot 4.2 · Java 21 · JPA · PostgreSQL   → http://localhost:8080/api
├── admin-frontend/   React · Vite · Tailwind (Admin UI)             → http://localhost:5173
└── user-frontend/    React · Vite · Tailwind (Customer UI)          → http://localhost:5174
```

## Quick Start

Run each app in its own terminal.

```bash
# 1. Backend (needs backend/.env – copy from backend/.env.example)
cd backend && ./gradlew bootRun

# 2. Admin UI
cd admin-frontend && npm install && npm run dev

# 3. Customer UI
cd user-frontend && npm install && npm run dev
```

## Demo Accounts (seeded on first start)

| Role  | Email                 | Password       | Use in        |
|-------|-----------------------|----------------|---------------|
| ADMIN | `admin@cinema.com`    | `Admin123!`    | Admin UI      |
| USER  | `customer@cinema.com` | `Customer123!` | Customer UI   |

Customers can also register. New accounts always get role `USER`. Admins are created manually (seeded).

## Backend

- Layered packages: `com.cinema.{controller, service, repository, entity, dto, exception, config}`
- 13 tables: `users`, `user_sessions`, `movies`, `cinemas`, `halls`, `seats`, `showtimes`, `snack_items`, `bookings`, `booking_seats`, `booking_snacks`, `payments`, `admin_logs`
- Response format: `{ "success": true, "message": "...", "data": {} }`
- Auth: BCrypt passwords + a simple session token (`X-Session-Token` header). No Spring Security, no JWT.
- Role and ownership checks live in the service layer (`AuthService.requireAdmin`, `requireActiveUser`).
- Business rules: backend-calculated prices, no double-booking (DB partial unique index), no past showtimes, no overlapping showtimes, suspended users blocked, cancellation releases seats and refunds payment, revenue counts `PAID` only.

API smoke test (40 checks, needs a running backend):

```bash
cd backend && ./api-smoke-test.sh http://localhost:8080/api
```

> [!WARNING]
> Simplified role handling is for a school prototype only. It is not secure enough for a public production system.

## Configuration

`backend/.env` (git-ignored):

```properties
DB_URL=jdbc:postgresql://<host>/neondb?sslmode=require
DB_USERNAME=neondb_owner
DB_PASSWORD=<password>
SERVER_PORT=8080
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
```

Frontends read `VITE_API_BASE_URL` (default `http://localhost:8080/api`).
