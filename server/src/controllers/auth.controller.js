import { z } from "zod";
import { authService } from "../services/auth.service.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
});

export const authController = {
  async register(req, res) {
    const payload = registerSchema.parse(req.body);
    const result = await authService.register(payload);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      ...result,
    });
  },

  async login(req, res) {
    const payload = loginSchema.parse(req.body);
    const result = await authService.login(payload);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      ...result,
    });
  },

  async logout(req, res) {
    res.status(200).json({
      success: true,
      message: "Logout successful. Remove the token on the client.",
    });
  },

  async me(req, res) {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  },
};
