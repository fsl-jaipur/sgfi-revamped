import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { submit } from "../controllers/registration.controller.js";
import { rateLimit } from "../middleware/rateLimit.js";

export const registrationRoutes = Router();

// Optional passport photo: JPG or PNG, up to 2 MB, held in memory until validated.
const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 30 },
  fileFilter: (_req, file, cb) => cb(null, ["image/jpeg", "image/png"].includes(file.mimetype)),
}).single("photo");

/** A photo that is too big or the wrong kind is a field error, like any other. */
function photo(req: Request, res: Response, next: NextFunction) {
  photoUpload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) return void res.status(400).json({ error: "invalid", errors: { photo: "photo" } });
    if (err) return next(err);
    next();
  });
}

registrationRoutes.post("/", rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: "rate" }), photo, submit);
