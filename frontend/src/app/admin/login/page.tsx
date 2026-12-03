"use client";

import Image from "next/image";
import { useState } from "react";
import { api, ApiError } from "../_lib/api";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/auth/login", { method: "POST", json: { email: fd.get("email"), password: fd.get("password") } });
      const next = new URLSearchParams(location.search).get("next");
      location.href = next && next.startsWith("/admin") ? next : "/admin/";
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't reach the server.");
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-950 p-5">
      <form onSubmit={submit} className="card w-full max-w-sm p-8" noValidate>
        <div className="mb-6 flex items-center gap-3">
          <Image src="/images/logo.png" alt="" width={44} height={44} className="size-11 rounded-full bg-navy-900 object-contain" />
          <div>
            <h1 className="text-xl font-bold text-navy-900">SGFI CMS</h1>
            <p className="text-sm text-muted">Sign in to edit the website</p>
          </div>
        </div>
        {error && <p role="alert" className="mb-4 rounded-[10px] bg-danger/10 p-3 font-semibold text-danger">{error}</p>}
        <div className="grid gap-4">
          <div>
            <label htmlFor="email" className="field-label">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required className="field-input" />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="field-input" />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </div>
      </form>
    </main>
  );
}
