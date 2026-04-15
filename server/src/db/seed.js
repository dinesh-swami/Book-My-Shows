import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "./client.js";
import { movies, seats, users } from "./schema.js";
import { env } from "../config/env.js";

const defaultMovie = {
  title: "Dhurandhar: The Revenge",
  slug: "dhurandhar-the-revenge",
  description:
    "An adrenaline-heavy mock blockbuster used for the booking assignment. Focus is on auth, seats, and safe booking flow.",
  posterUrl:
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1200&q=80",
  showTime: "Today, 7:30 PM",
  language: "Hindi",
  durationMinutes: 138,
  rating: "U/A 16+",
};

function createSeatMap(movieId) {
  const rows = ["A", "B", "C", "D"];
  const seatsPerRow = 5;
  const entries = [];
  let seatNumber = 1;

  rows.forEach((row) => {
    for (let col = 1; col <= seatsPerRow; col += 1) {
      entries.push({
        movieId,
        seatNumber,
        seatLabel: `${row}${col}`,
      });
      seatNumber += 1;
    }
  });

  return entries;
}

async function seed() {
  const existingAdmin = await db.query.users.findFirst({
    where: eq(users.email, env.adminEmail),
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);

    await db.insert(users).values({
      name: env.adminName,
      email: env.adminEmail,
      passwordHash,
      role: "admin",
    });
  }

  let movie = await db.query.movies.findFirst({
    where: eq(movies.slug, defaultMovie.slug),
  });

  if (!movie) {
    const insertedMovies = await db
      .insert(movies)
      .values(defaultMovie)
      .returning({ id: movies.id, slug: movies.slug });

    movie = insertedMovies[0];
  }

  const existingSeat = await db.query.seats.findFirst({
    where: eq(seats.movieId, movie.id),
  });

  if (!existingSeat) {
    await db.insert(seats).values(createSeatMap(movie.id));
  }

  console.log("Seed completed successfully.");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
