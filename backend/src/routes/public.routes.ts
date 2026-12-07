import { Router } from "express";
import * as content from "../controllers/public.controller.js";
import * as records from "../controllers/records.controller.js";
import { publicGet } from "../controllers/global.controller.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const publicRoutes = Router();
publicRoutes.get("/globals/:slug", publicGet);
// Athlete records: specific routes first, so they are not taken for a collection name.
publicRoutes.get("/players", records.players);
publicRoutes.get("/rankings", records.rankings);
publicRoutes.get("/verify/:id", rateLimit({ windowMs: 60 * 1000, max: 30, message: "rate" }), records.verify);
publicRoutes.get("/certificates/:id", rateLimit({ windowMs: 60 * 1000, max: 30, message: "rate" }), records.certificate);
publicRoutes.get("/championships/:slug/participants", records.participants);
publicRoutes.get("/:collection", content.list);
publicRoutes.get("/:collection/slugs", content.slugs);
publicRoutes.get("/:collection/:slug", content.bySlug);
