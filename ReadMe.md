






CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    role ENUM('USER','ADMIN')
        NOT NULL DEFAULT 'USER',

    status ENUM('ACTIVE','SUSPENDED')
        NOT NULL DEFAULT 'ACTIVE',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 2. MOVIES
-- ==========================================

CREATE TABLE movies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    duration_min INT,
    poster_url VARCHAR(500),

    status ENUM('NOW_SHOWING','UPCOMING','ARCHIVED')
        NOT NULL DEFAULT 'NOW_SHOWING',

    release_date DATE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 3. CINEMAS
-- ==========================================

CREATE TABLE cinemas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    address VARCHAR(255)
);

-- ==========================================
-- 4. HALLS
-- ==========================================

CREATE TABLE halls (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cinema_id BIGINT NOT NULL,
    name VARCHAR(50) NOT NULL,

    type ENUM('2D','3D','IMAX','SCREENX','VIP')
        NOT NULL,

    ticket_price DECIMAL(6,2) NOT NULL,
    is_vip BOOLEAN NOT NULL DEFAULT FALSE,

    UNIQUE (cinema_id, name),

    CONSTRAINT fk_halls_cinema
        FOREIGN KEY (cinema_id)
        REFERENCES cinemas(id)
        ON DELETE CASCADE
);

-- ==========================================
-- 5. SEATS
-- ==========================================

CREATE TABLE seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hall_id BIGINT NOT NULL,
    row_label VARCHAR(2) NOT NULL,
    seat_number INT NOT NULL,
    seat_label VARCHAR(6) NOT NULL,

    UNIQUE (hall_id, seat_label),

    CONSTRAINT fk_seats_hall
        FOREIGN KEY (hall_id)
        REFERENCES halls(id)
        ON DELETE CASCADE
);

-- ==========================================
-- 6. SHOWTIMES
-- ==========================================

CREATE TABLE showtimes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    movie_id BIGINT NOT NULL,
    hall_id BIGINT NOT NULL,
    show_date DATE NOT NULL,
    start_time TIME NOT NULL,

    UNIQUE (hall_id, show_date, start_time),

    CONSTRAINT fk_showtimes_movie
        FOREIGN KEY (movie_id)
        REFERENCES movies(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_showtimes_hall
        FOREIGN KEY (hall_id)
        REFERENCES halls(id)
        ON DELETE CASCADE
);

-- ==========================================
-- 7. SNACK ITEMS
-- ==========================================

CREATE TABLE snack_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,

    category ENUM('SNACK','DRINK')
        NOT NULL,

    size VARCHAR(20),
    price DECIMAL(6,2) NOT NULL,

    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- ==========================================
-- 8. BOOKINGS
-- ==========================================

CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    showtime_id BIGINT NOT NULL,

    ticket_quantity INT NOT NULL,
    ticket_price DECIMAL(6,2) NOT NULL,
    ticket_total DECIMAL(8,2) NOT NULL,
    snack_total DECIMAL(8,2) NOT NULL DEFAULT 0,
    total DECIMAL(8,2) NOT NULL,

    payment_method ENUM('CASH','CARD','QR')
        NOT NULL DEFAULT 'CASH',

    status ENUM('CONFIRMED','CANCELLED')
        NOT NULL DEFAULT 'CONFIRMED',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_ticket_quantity
        CHECK (ticket_quantity > 0),

    CONSTRAINT fk_bookings_user
        FOREIGN KEY (user_id)
        REFERENCES users(id),

    CONSTRAINT fk_bookings_showtime
        FOREIGN KEY (showtime_id)
        REFERENCES showtimes(id)
);

-- ==========================================
-- 9. BOOKING SEATS
-- ==========================================

CREATE TABLE booking_seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    showtime_id BIGINT NOT NULL,
    seat_id BIGINT NOT NULL,

    UNIQUE (showtime_id, seat_id),

    CONSTRAINT fk_bs_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_bs_showtime
        FOREIGN KEY (showtime_id)
        REFERENCES showtimes(id),

    CONSTRAINT fk_bs_seat
        FOREIGN KEY (seat_id)
        REFERENCES seats(id)
);

-- ==========================================
-- 10. BOOKING ITEMS
-- ==========================================

CREATE TABLE booking_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    snack_item_id BIGINT NOT NULL,

    item_name VARCHAR(120) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(6,2) NOT NULL,

    CONSTRAINT chk_item_quantity
        CHECK (quantity > 0),

    CONSTRAINT fk_bi_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_bi_snack
        FOREIGN KEY (snack_item_id)
        REFERENCES snack_items(id)
);

-- ==========================================
-- 11. PAYMENTS
-- ==========================================

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    amount DECIMAL(8,2) NOT NULL,

    payment_method ENUM('CASH','CARD','QR')
        NOT NULL,

    status ENUM('PENDING','PAID','FAILED','REFUNDED')
        NOT NULL DEFAULT 'PENDING',

    transaction_reference VARCHAR(255),

    paid_at TIMESTAMP NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (booking_id),

    CONSTRAINT fk_payments_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
);

-- ==========================================
-- 12. ADMIN LOGS
-- ==========================================

CREATE TABLE admin_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,

    action VARCHAR(100) NOT NULL,
    description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_admin_logs_user
        FOREIGN KEY (admin_id)
        REFERENCES users(id)
);

-- ==========================================
-- 13. INDEXES
-- ==========================================

CREATE INDEX idx_movies_status
ON movies(status);

CREATE INDEX idx_showtimes_date
ON showtimes(show_date);

CREATE INDEX idx_bookings_user
ON bookings(user_id);

CREATE INDEX idx_bookings_status
ON bookings(status);

CREATE INDEX idx_payments_status
ON payments(status);

CREATE INDEX idx_admin_logs_admin
ON admin_logs(admin_id);

-- ==========================================
-- END OF DATABASE
-- ==========================================
