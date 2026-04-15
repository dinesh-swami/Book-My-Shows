import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { existsSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { movieRouter } from "./routes/movie.routes.js";
import { bookingRouter } from "./routes/booking.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { bookingController } from "./controllers/booking.controller.js";
import { asyncHandler } from "./utils/async-handler.js";
import { requireAuth } from "./middlewares/auth.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFoundHandler } from "./middlewares/not-found.js";

const app = express();
const serverRoot = fileURLToPath(new URL("../", import.meta.url));
const clientDistPath = resolve(serverRoot, "../client/dist");

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: false,
  }),
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Book My Ticket API is running.",
  });
});

app.get("/seats", asyncHandler(bookingController.getLegacySeats));
app.put("/:id/:name", requireAuth, asyncHandler(bookingController.createLegacyBooking));

app.use("/api/auth", authRouter);
app.use("/api/movies", movieRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/admin", adminRouter);

if (existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.get(/^\/(?!api|health|seats).*/, (req, res) => {
    res.sendFile(resolve(clientDistPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Frontend is not built yet. Run the React client in development mode.",
      clientUrl: env.corsOrigin,
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
