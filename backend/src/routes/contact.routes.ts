import { Router } from "express";
import { submit } from "../controllers/contact.controller.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const contactRoutes = Router();
contactRoutes.post("/", rateLimit({ windowMs: 10 * 60 * 1000, max: 3, message: "rate" }), submit);
