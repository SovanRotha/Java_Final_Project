# Cinema Booking Management System

University project: Spring Boot REST API + two separate React frontends sharing one PostgreSQL (Neon) database, served on the same origin under `/customer` and `/admin`.

```text
Java final/
├── backend/          Spring Boot 4.2 · Java 21 · JPA · PostgreSQL   → http://localhost:8080/api
├── admin-frontend/   React · Vite · Tailwind (Admin UI)             → http://localhost:8080/admin
└── user-frontend/    React · Vite · Tailwind (Customer UI)          → http://localhost:8080/customer
```

## Quick Start

Build both React portals into Spring Boot and start one server on port `8080`:

```bash
./build-portals.sh
cd backend && ./gradlew bootRun
```

Then open:
- **Customer Portal:** `http://localhost:8080/customer` (also `/` redirects here)
- **Admin Portal:** `http://localhost:8080/admin`
- **REST API:** `http://localhost:8080/api`

Optional hot-reload dev servers (proxied to `http://localhost:8080/api`):

```bash
cd admin-frontend && npm run dev   # http://localhost:5173/admin/
cd user-frontend && npm run dev    # http://localhost:5174/customer/
```

## Demo Accounts (seeded on first start)

| Role  | Email                 | Password       | Portal     |
|-------|-----------------------|----------------|------------|
| ADMIN | `admin@cinema.com`    | `Admin123!`    | `/admin`   |
| USER  | `customer@cinema.com` | `Customer123!` | `/customer`|

Customers can also register. New accounts always get role `USER`. Admins are created manually (seeded).

## Backend

- Layered packages: `com.cinema.{controller, service, repository, entity, dto, exception, config}`
- 13 tables: `users`, `user_sessions`, `movies`, `cinemas`, `halls`, `seats`, `showtimes`, `snack_items`, `bookings`, `booking_seats`, `booking_snacks`, `payments`, `admin_logs`
- Response format: `{ "success": true, "message": "...", "data": {} }`
- Auth: BCrypt passwords + a simple session token (`X-Session-Token` header). No Spring Security, no JWT.
- Role and ownership checks live in the service layer (`AuthService.requireAdmin`, `requireActiveUser`).

API smoke test (40 checks, needs a running backend):

```bash
cd backend && ./api-smoke-test.sh http://localhost:8080/api
```

> [!WARNING]
> Simplified role handling is for a school prototype only. It is not secure enough for a public production system.
