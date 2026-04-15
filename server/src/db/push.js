import { pool } from "./client.js";

const statements = [
  `
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'user');
      END IF;
    END
    $$;
  `,
  `
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'seat_status') THEN
        CREATE TYPE seat_status AS ENUM ('available', 'booked');
      END IF;
    END
    $$;
  `,
  `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role user_role NOT NULL DEFAULT 'user',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `,
  `
    CREATE TABLE IF NOT EXISTS movies (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      slug VARCHAR(160) NOT NULL UNIQUE,
      description TEXT NOT NULL,
      poster_url TEXT NOT NULL,
      show_time VARCHAR(100) NOT NULL,
      language VARCHAR(50) NOT NULL,
      duration_minutes INTEGER NOT NULL,
      rating VARCHAR(10) NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `,
  `
    CREATE TABLE IF NOT EXISTS seats (
      id SERIAL PRIMARY KEY,
      movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
      seat_number INTEGER NOT NULL,
      seat_label VARCHAR(20) NOT NULL,
      status seat_status NOT NULL DEFAULT 'available',
      booked_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      booked_by_name VARCHAR(120),
      booked_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `,
  `
    CREATE UNIQUE INDEX IF NOT EXISTS movie_seat_unique
    ON seats (movie_id, seat_number);
  `,
  `
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      booking_reference VARCHAR(32) NOT NULL UNIQUE,
      movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
      seat_id INTEGER NOT NULL UNIQUE REFERENCES seats(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      seat_label VARCHAR(20) NOT NULL,
      movie_title VARCHAR(150) NOT NULL,
      booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `,
];

async function pushSchema() {
  try {
    for (const statement of statements) {
      await pool.query(statement);
    }

    console.log("Database schema is ready.");
  } catch (error) {
    console.error("Schema push failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

pushSchema();
