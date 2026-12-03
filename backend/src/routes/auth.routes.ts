import { Router } from "express";
import { changePassword, login, logout, me } from "../controllers/auth.controller.js";
import { requireCsrfHeader, requireStaff } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const authRoutes = Router();
authRoutes.use(requireCsrfHeader);
authRoutes.post("/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many sign-in attempts. Try again later." }), login);
authRoutes.post("/logout", logout);
authRoutes.get("/me", me);
authRoutes.post("/password", requireStaff, changePassword);
