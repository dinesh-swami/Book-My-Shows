import { Router } from "express";
import { bookingController } from "../controllers/booking.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const movieRouter = Router();

movieRouter.get("/active", asyncHandler(bookingController.getMovie));
