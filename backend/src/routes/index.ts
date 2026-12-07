import { Router } from "express";
import mongoose from "mongoose";
import { authRoutes } from "./auth.routes.js";
import { adminRoutes } from "./admin.routes.js";
import { publicRoutes } from "./public.routes.js";
import { contactRoutes } from "./contact.routes.js";
import { registrationRoutes } from "./registration.routes.js";
import { submit as submitEntry } from "../controllers/entry.controller.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const api = Router();
api.get("/health", (_req, res) => {
  const db = mongoose.connection.readyState === 1;
  res.status(db ? 200 : 503).json({ ok: db });
});
api.use("/auth", authRoutes);
api.use("/admin", adminRoutes);
api.use("/public", publicRoutes);
api.use("/contact", contactRoutes);
api.use("/registrations", registrationRoutes);
// Championship entries: Player ID + date of birth. The limit also slows down guessing dates of birth.
api.post("/entries", rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: "rate" }), submitEntry);
