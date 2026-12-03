"use client";

// Admin panel → backend. Calls go through the site's /backend proxy so the
// session cookie is first-party; every call carries the CSRF header the
// backend requires on writes.

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors: FieldErrors = {}) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/backend/api${path}`, {
    credentials: "same-origin",
    ...rest,
    headers: {
      "X-Requested-With": "sgfi-admin",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string; errors?: FieldErrors };
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !location.pathname.startsWith("/admin/login")) {
      location.href = `/admin/login/?next=${encodeURIComponent(location.pathname)}`;
    }
    throw new ApiError(res.status, body.error ?? `Request failed (${res.status})`, body.errors);
  }
  return body as T;
}

export const uploadUrl = (kind: "media" | "files", filename: string) => `/uploads/${kind}/${encodeURIComponent(filename)}`;
