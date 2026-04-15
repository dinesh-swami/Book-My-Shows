import { Router } from "express";
import { adminController } from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

export const adminRouter = Router();

adminRouter.get(
  "/dashboard",
  requireAuth,
  requireRole("admin"),
  asyncHandler(adminController.getDashboard),
);
