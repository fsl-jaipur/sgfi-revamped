// Creates an admin, or resets an existing account's password and unlocks it.
//   SEED_ADMIN_EMAIL=you@example.org SEED_ADMIN_PASSWORD='…' npm run admin
// Uses DATABASE_URI (from .env or the environment), so check which database
// that points at first: the seed and this script write to it.
import bcrypt from "bcryptjs";
import { connectDb, disconnectDb } from "../db/connect.js";
import { User } from "../models/User.js";

const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD ?? "";

async function main() {
  if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.");
  if (password.length < 10) throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters.");

  const conn = await connectDb();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.loginAttempts = 0;
    existing.lockUntil = null;
    await existing.save();
    console.log(`[admin] reset password and unlocked ${email} (database ${conn.name})`);
  } else {
    await User.create({ email, name: "SGFI Admin", role: "admin", passwordHash });
    console.log(`[admin] created ${email} (database ${conn.name})`);
  }
}

main()
  .catch((e) => {
    console.error(`[admin] ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  })
  .finally(() => disconnectDb());
