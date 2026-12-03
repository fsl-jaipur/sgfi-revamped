"use client";

import { useState } from "react";
import { api, ApiError, type FieldErrors } from "../../_lib/api";
import { useMeta } from "../../_lib/meta";

export default function AccountPage() {
  const { user } = useMeta();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setErrors({});
    setDone(false);
    try {
      await api("/auth/password", { method: "POST", json: { current: fd.get("current"), password: fd.get("password") } });
      setDone(true);
      form.reset();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.errors);
    }
  };

  return (
    <>
      <h1 className="display text-[40px] text-navy-900">Your account</h1>
      <p className="mt-2 text-ink-soft">{user.name} · {user.email} · <span className="capitalize">{user.role}</span></p>
      <form onSubmit={submit} className="card mt-6 grid max-w-md gap-4 p-6" noValidate>
        <h2 className="text-lg font-bold text-navy-900">Change password</h2>
        {done && <p role="status" className="rounded-[10px] bg-success-soft p-3 font-semibold text-success">Password changed.</p>}
        <div>
          <label htmlFor="current" className="field-label">Current password</label>
          <input id="current" name="current" type="password" autoComplete="current-password" className="field-input" aria-invalid={errors.current ? true : undefined} />
          {errors.current && <p className="field-error">{errors.current}</p>}
        </div>
        <div>
          <label htmlFor="password" className="field-label">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" className="field-input" aria-invalid={errors.password ? true : undefined} />
          <p className="field-hint">At least 10 characters.</p>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" className="btn btn-primary">Change password</button>
      </form>
    </>
  );
}
