import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { User } from "../models/User.js";
import { COOKIE, cookieOptions, signSession, type AuthUser } from "../middleware/auth.js";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

export async function login(req: Request, res: Response) {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!email || !password) return void res.status(400).json({ error: "Enter your email and password." });

  const user = await User.findOne({ email }).select("+passwordHash +loginAttempts +lockUntil");
  if (user?.lockUntil && user.lockUntil > new Date()) {
    return void res.status(423).json({ error: "Too many failed attempts. Try again in 15 minutes." });
  }
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : await bcrypt.compare(password, "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok) {
    if (user) {
      user.loginAttempts = (user.loginAttempts ?? 0) + 1;
      if (user.loginAttempts >= MAX_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_MS);
        user.loginAttempts = 0;
      }
      await user.save();
    }
    return void res.status(401).json({ error: "Email or password is incorrect." });
  }
  user.loginAttempts = 0;
  user.lockUntil = null;
  await user.save();

  const session: AuthUser = { id: String(user._id), email: user.email, name: user.name, role: user.role };
  res.cookie(COOKIE, signSession(session), cookieOptions());
  res.json({ user: session });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true });
}

export function me(req: Request, res: Response) {
  res.json({ user: req.user ?? null });
}

export async function changePassword(req: Request, res: Response) {
  const current = String(req.body?.current ?? "");
  const next = String(req.body?.password ?? "");
  if (next.length < 10) return void res.status(400).json({ errors: { password: "Use at least 10 characters." } });
  const user = await User.findById(req.user!.id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return void res.status(400).json({ errors: { current: "Current password is incorrect." } });
  }
  user.passwordHash = await bcrypt.hash(next, 12);
  await user.save();
  res.json({ ok: true });
}
