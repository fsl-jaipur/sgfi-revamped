import { Router, type NextFunction, type Request, type Response } from "express";
import * as collection from "../controllers/collection.controller.js";
import * as globals from "../controllers/global.controller.js";
import { uploadFile, uploadMedia } from "../controllers/upload.controller.js";
import { meta } from "../controllers/meta.controller.js";
import { photo as registrationPhoto } from "../controllers/registration.controller.js";
import { requireAdmin, requireCsrfHeader, requireStaff } from "../middleware/auth.js";
import { uploadDocument, uploadImage } from "../middleware/upload.js";
import { registry } from "../models/define.js";

// Everything here needs a signed-in admin or editor. Collections marked
// access: "admin" (users, audit log) are admin-only.

export const adminRoutes = Router();
adminRoutes.use(requireStaff, requireCsrfHeader);

function collectionAccess(req: Request, res: Response, next: NextFunction) {
  const def = registry.get(String(req.params.collection))?.def;
  if (!def) return void res.status(404).json({ error: "Unknown collection." });
  if (def.access === "admin" && req.user!.role !== "admin") return void res.status(403).json({ error: "Only admins can do this." });
  next();
}

adminRoutes.get("/meta", meta);
adminRoutes.post("/media/upload", uploadImage, uploadMedia);
adminRoutes.post("/files/upload", uploadDocument, uploadFile);
adminRoutes.get("/registrations/:id/photo", requireAdmin, registrationPhoto);
adminRoutes.get("/globals/:slug", globals.adminGet);
adminRoutes.put("/globals/:slug", globals.adminPut);
adminRoutes.get("/:collection", collectionAccess, collection.list);
adminRoutes.post("/:collection", collectionAccess, collection.create);
adminRoutes.get("/:collection/:id", collectionAccess, collection.getOne);
adminRoutes.patch("/:collection/:id", collectionAccess, collection.update);
adminRoutes.delete("/:collection/:id", collectionAccess, collection.remove);
