import { bookingService } from "../services/booking.service.js";

export const adminController = {
  async getDashboard(req, res) {
    const result = await bookingService.getAdminDashboard();

    res.status(200).json({
      success: true,
      ...result,
    });
  },
};
