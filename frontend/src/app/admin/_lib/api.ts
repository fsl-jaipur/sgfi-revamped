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
      // Session expired: a full page load to the login screen (this is not a component, so no router).
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.href = `/admin/login/?next=${encodeURIComponent(location.pathname)}`;
    }
    throw new ApiError(res.status, body.error ?? `Request failed (${res.status})`, body.errors);
  }
  return body as T;
}

/** Where an uploaded file is served: its Cloudinary URL, or the /uploads proxy (local disk). */
export const uploadUrl = (kind: "media" | "files", doc: { filename: string; url?: string | null }) =>
  doc.url || `/uploads/${kind}/${encodeURIComponent(doc.filename)}`;
