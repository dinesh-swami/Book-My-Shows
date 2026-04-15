import { z } from "zod";
import { bookingService } from "../services/booking.service.js";

const bookingSchema = z.object({
  seatId: z.coerce.number().int().positive(),
});

export const bookingController = {
  async getLegacySeats(req, res) {
    const seats = await bookingService.getLegacySeats();

    res.status(200).json(seats);
  },

  async getMovie(req, res) {
    const result = await bookingService.getActiveMovieWithSeats();

    res.status(200).json({
      success: true,
      ...result,
    });
  },

  async createBooking(req, res) {
    const payload = bookingSchema.parse(req.body);
    const result = await bookingService.createBooking({
      seatId: payload.seatId,
      user: req.user,
    });

    res.status(201).json(result);
  },

  async createLegacyBooking(req, res) {
    const seatId = Number(req.params.id);
    const result = await bookingService.createBooking({
      seatId,
      user: req.user,
    });

    res.status(200).json({
      rowCount: 1,
      booking: result.booking,
    });
  },

  async getMyBookings(req, res) {
    const items = await bookingService.getUserBookings(req.user.id);

    res.status(200).json({
      success: true,
      items,
    });
  },
};
