import { desc, eq } from "drizzle-orm";
import { db, pool } from "../db/client.js";
import { bookings, movies, seats } from "../db/schema.js";
import { HttpError } from "../utils/http-error.js";

function formatLegacySeat(seat) {
  return {
    id: seat.id,
    name: seat.bookedByName ?? "",
    isbooked: seat.status === "booked" ? 1 : 0,
  };
}

function makeBookingReference(seatId, userId) {
  const timestamp = Date.now().toString().slice(-8);
  return `BMT-${timestamp}-${seatId}-${userId}`;
}

function mapBookingRow(row) {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    movieId: row.movie_id,
    seatId: row.seat_id,
    userId: row.user_id,
    seatLabel: row.seat_label,
    movieTitle: row.movie_title,
    bookedAt: row.booked_at,
  };
}

export const bookingService = {
  async getActiveMovieWithSeats() {
    const movie = await db.query.movies.findFirst({
      where: eq(movies.isActive, true),
    });

    if (!movie) {
      throw new HttpError(404, "No active movie is configured.");
    }

    const movieSeats = await db.query.seats.findMany({
      where: eq(seats.movieId, movie.id),
      orderBy: (table, { asc }) => [asc(table.seatNumber)],
    });

    return {
      movie: {
        ...movie,
        seats: movieSeats.map((seat) => ({
          id: seat.id,
          seatNumber: seat.seatNumber,
          seatLabel: seat.seatLabel,
          status: seat.status,
          bookedByName: seat.bookedByName,
        })),
      },
      summary: {
        totalSeats: movieSeats.length,
        bookedSeats: movieSeats.filter((seat) => seat.status === "booked").length,
        availableSeats: movieSeats.filter((seat) => seat.status === "available").length,
      },
    };
  },

  async getLegacySeats() {
    const activeMovie = await db.query.movies.findFirst({
      where: eq(movies.isActive, true),
    });

    if (!activeMovie) {
      return [];
    }

    const movieSeats = await db.query.seats.findMany({
      where: eq(seats.movieId, activeMovie.id),
      orderBy: (table, { asc }) => [asc(table.seatNumber)],
    });

    return movieSeats.map(formatLegacySeat);
  },

  async createBooking({ seatId, user }) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const seatResult = await client.query(
        `
          SELECT
            s.id,
            s.movie_id,
            s.seat_label,
            s.status,
            m.title AS movie_title
          FROM seats s
          INNER JOIN movies m ON m.id = s.movie_id
          WHERE s.id = $1 AND m.is_active = true
          FOR UPDATE
        `,
        [seatId],
      );

      if (seatResult.rowCount === 0) {
        throw new HttpError(404, "Seat not found for the active movie.");
      }

      const seat = seatResult.rows[0];

      if (seat.status === "booked") {
        throw new HttpError(409, "Seat already booked.");
      }

      const bookingReference = makeBookingReference(seat.id, user.id);

      await client.query(
        `
          UPDATE seats
          SET status = 'booked',
              booked_by_user_id = $2,
              booked_by_name = $3,
              booked_at = NOW(),
              updated_at = NOW()
          WHERE id = $1
        `,
        [seat.id, user.id, user.name],
      );

      const bookingResult = await client.query(
        `
          INSERT INTO bookings (
            booking_reference,
            movie_id,
            seat_id,
            user_id,
            seat_label,
            movie_title
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id, booking_reference, movie_id, seat_id, user_id, seat_label, movie_title, booked_at
        `,
        [bookingReference, seat.movie_id, seat.id, user.id, seat.seat_label, seat.movie_title],
      );

      await client.query("COMMIT");

      return {
        success: true,
        booking: mapBookingRow(bookingResult.rows[0]),
      };
    } catch (error) {
      await client.query("ROLLBACK");

      if (error.code === "23505") {
        throw new HttpError(409, "Seat already booked.");
      }

      throw error;
    } finally {
      client.release();
    }
  },

  async getUserBookings(userId) {
    return db
      .select({
        id: bookings.id,
        bookingReference: bookings.bookingReference,
        movieTitle: bookings.movieTitle,
        seatLabel: bookings.seatLabel,
        bookedAt: bookings.bookedAt,
      })
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.bookedAt));
  },

  async getAdminDashboard() {
    const [allUsers, allBookings, activeMovie, allSeats] = await Promise.all([
      db.query.users.findMany(),
      db.query.bookings.findMany({
        orderBy: (table, { desc: orderDesc }) => [orderDesc(table.bookedAt)],
      }),
      db.query.movies.findFirst({
        where: eq(movies.isActive, true),
      }),
      db.query.seats.findMany(),
    ]);

    return {
      stats: {
        users: allUsers.length,
        admins: allUsers.filter((user) => user.role === "admin").length,
        bookings: allBookings.length,
        availableSeats: allSeats.filter((seat) => seat.status === "available").length,
      },
      activeMovie,
      users: allUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      })),
      bookings: allBookings,
    };
  },
};
