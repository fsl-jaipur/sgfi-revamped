import type { Request, Response } from "express";
import { globalRegistry, registry } from "../models/define.js";

/** Field definitions the admin panel builds its lists and forms from. Filtered by role. */
export function meta(req: Request, res: Response) {
  const isAdmin = req.user!.role === "admin";
  const collections = [...registry.values()]
    .map((e) => e.def)
    .filter((d) => isAdmin || d.access === "content");
  const globals = [...globalRegistry.values()]
    .map((e) => e.def)
    .filter((d) => isAdmin || d.access === "content");
  res.json({ user: req.user, collections, globals });
}
