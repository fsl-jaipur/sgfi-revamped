import express from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import "./models/index.js";
import { env } from "./config/env.js";
import { api } from "./routes/index.js";
import { readSession } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { uploadRoot } from "./middleware/upload.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", env.trustProxy);
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.use(cookieParser());
  app.use(readSession);

  // Uploaded images and documents. Filenames carry a random suffix and never
  // change, so they can be cached for a long time.
  app.use(
    "/uploads",
    express.static(uploadRoot, {
      immutable: true,
      maxAge: "365d",
      index: false,
      setHeaders: (res, file) => {
        if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) res.setHeader("Content-Disposition", "attachment");
      },
    }),
  );

  app.use("/api", api);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
