import type { NextFunction, Request, Response } from "express";

/**
 * Small in-memory fixed-window limiter, per client IP. Good for one Node
 * process; with several instances, the CDN/WAF limit in DEPLOY.md applies too.
 */
export function rateLimit({ windowMs, max, message }: { windowMs: number; max: number; message: string }) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip ?? "unknown";
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      res.setHeader("Retry-After", Math.ceil(windowMs / 1000));
      return void res.status(429).json({ error: message, code: "rate" });
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    next();
  };
}
