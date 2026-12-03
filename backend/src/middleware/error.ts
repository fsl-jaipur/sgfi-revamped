import type { NextFunction, Request, Response } from "express";
import multer from "multer";

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Not found." });
}

// Express 5 forwards rejected promises here, so controllers can just throw.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  void _next;
  if (err instanceof multer.MulterError) {
    return void res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "The file is too large." : err.message });
  }
  const e = err as { status?: number; message?: string; code?: number; keyValue?: Record<string, unknown>; name?: string };
  if (e.code === 11000) {
    const field = Object.keys(e.keyValue ?? {})[0] ?? "value";
    return void res.status(409).json({ error: "Already in use.", errors: { [field]: "This value is already used by another item." } });
  }
  if (e.name === "CastError") return void res.status(400).json({ error: "Invalid id." });
  const status = e.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong." : e.message });
}
