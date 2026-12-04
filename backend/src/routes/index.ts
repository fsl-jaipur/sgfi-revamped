import { Router } from "express";
import mongoose from "mongoose";
import { authRoutes } from "./auth.routes.js";
import { adminRoutes } from "./admin.routes.js";
import { publicRoutes } from "./public.routes.js";
import { contactRoutes } from "./contact.routes.js";
import { registrationRoutes } from "./registration.routes.js";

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
