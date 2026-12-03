import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// Staff sign in with email + password and get a JWT in an httpOnly cookie
// (8 hours). The admin panel sends requests through the site's /backend proxy,
// so the cookie is first-party. API clients may send "Authorization: Bearer".

export const COOKIE = "sgfi_session";
export const SESSION_HOURS = 8;

export type Role = "admin" | "editor";
export type AuthUser = { id: string; email: string; name: string; role: Role };

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

export function signSession(user: AuthUser) {
  return jwt.sign(user, env.jwtSecret, { expiresIn: `${SESSION_HOURS}h` });
}

export function cookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: env.isProd, path: "/", maxAge: SESSION_HOURS * 3600 * 1000 };
}

/** Reads the session if present; never rejects. */
export function readSession(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : (req.cookies?.[COOKIE] as string | undefined);
  if (token) {
    try {
      const p = jwt.verify(token, env.jwtSecret) as AuthUser;
      req.user = { id: p.id, email: p.email, name: p.name, role: p.role };
    } catch {
      // expired or tampered: treat as signed out
    }
  }
  next();
}

export function requireStaff(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return void res.status(401).json({ error: "Please sign in." });
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return void res.status(401).json({ error: "Please sign in." });
  if (req.user.role !== "admin") return void res.status(403).json({ error: "Only admins can do this." });
  next();
}

/**
 * CSRF guard for cookie sessions: state-changing requests must carry a custom
 * header, which a cross-site form or image cannot add without a CORS preflight.
 */
export function requireCsrfHeader(req: Request, res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.headers.authorization?.startsWith("Bearer ")) return next();
  if (req.headers["x-requested-with"] !== "sgfi-admin") return void res.status(403).json({ error: "Missing request header." });
  next();
}
