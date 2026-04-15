import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { users } from "../db/schema.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

function normalizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function createToken(user) {
  return jwt.sign(
    {
      role: user.role,
      email: user.email,
      name: user.name,
    },
    env.jwtSecret,
    {
      subject: String(user.id),
      expiresIn: env.jwtExpiresIn,
    },
  );
}

export const authService = {
  async register({ name, email, password }) {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      throw new HttpError(409, "An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const insertedUsers = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role: "user",
      })
      .returning();

    const user = insertedUsers[0];

    return {
      user: normalizeUser(user),
      token: createToken(user),
    };
  },

  async login({ email, password }) {
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      throw new HttpError(401, "Invalid email or password.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new HttpError(401, "Invalid email or password.");
    }

    return {
      user: normalizeUser(user),
      token: createToken(user),
    };
  },

  async findUserById(id) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, Number(id)),
    });

    return normalizeUser(user);
  },
};
