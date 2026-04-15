import { Router } from "express";
import { bookingController } from "../controllers/booking.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

export const bookingRouter = Router();

bookingRouter.post("/", requireAuth, asyncHandler(bookingController.createBooking));
bookingRouter.get("/me", requireAuth, asyncHandler(bookingController.getMyBookings));
