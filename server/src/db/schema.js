import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["admin", "user"]);
export const seatStatusEnum = pgEnum("seat_status", ["available", "booked"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const movies = pgTable("movies", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 150 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  description: text("description").notNull(),
  posterUrl: text("poster_url").notNull(),
  showTime: varchar("show_time", { length: 100 }).notNull(),
  language: varchar("language", { length: 50 }).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  rating: varchar("rating", { length: 10 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const seats = pgTable(
  "seats",
  {
    id: serial("id").primaryKey(),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    seatNumber: integer("seat_number").notNull(),
    seatLabel: varchar("seat_label", { length: 20 }).notNull(),
    status: seatStatusEnum("status").notNull().default("available"),
    bookedByUserId: integer("booked_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    bookedByName: varchar("booked_by_name", { length: 120 }),
    bookedAt: timestamp("booked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    movieSeatUnique: uniqueIndex("movie_seat_unique").on(table.movieId, table.seatNumber),
  }),
);

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingReference: varchar("booking_reference", { length: 32 }).notNull().unique(),
  movieId: integer("movie_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  seatId: integer("seat_id")
    .notNull()
    .references(() => seats.id, { onDelete: "cascade" })
    .unique(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  seatLabel: varchar("seat_label", { length: 20 }).notNull(),
  movieTitle: varchar("movie_title", { length: 150 }).notNull(),
  bookedAt: timestamp("booked_at", { withTimezone: true }).notNull().defaultNow(),
});
