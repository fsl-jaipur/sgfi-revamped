import { Router } from "express";
import * as content from "../controllers/public.controller.js";
import { publicGet } from "../controllers/global.controller.js";

export const publicRoutes = Router();
publicRoutes.get("/globals/:slug", publicGet);
publicRoutes.get("/:collection", content.list);
publicRoutes.get("/:collection/slugs", content.slugs);
publicRoutes.get("/:collection/:slug", content.bySlug);
