import { ZodError } from "zod";

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  const isValidationError = error instanceof ZodError;
  const statusCode = isValidationError ? 400 : (error.statusCode ?? 500);
  const message = isValidationError
    ? "Validation failed."
    : statusCode >= 500
      ? "Internal server error"
      : error.message;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: isValidationError ? error.flatten() : (error.details ?? undefined),
  });
}
