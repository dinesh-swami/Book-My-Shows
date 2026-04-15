import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
import { authService } from "../services/auth.service.js";

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    next(new HttpError(401, "Authentication token is required."));
    return;
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await authService.findUserById(payload.sub);

    if (!user) {
      next(new HttpError(401, "Authenticated user no longer exists."));
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    next(new HttpError(401, "Invalid or expired authentication token."));
  }
}

export function requireRole(...roles) {
  return function authorizeRole(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new HttpError(403, "You do not have permission to access this resource."));
      return;
    }

    next();
  };
}
