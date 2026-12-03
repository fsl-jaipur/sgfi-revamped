"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, type FieldErrors } from "../../../_lib/api";
import { useMeta } from "../../../_lib/meta";
import { FieldInput } from "../../../_lib/fields";
import type { Values } from "../../../_lib/types";

export default function GlobalPage() {
  const { slug } = useParams<{ slug: string }>();
  const { globals } = useMeta();
  const def = globals.find((g) => g.slug === slug);
  const [values, setValues] = useState<Values | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (def) api<{ doc: Values }>(`/admin/globals/${def.slug}`).then((r) => setValues(r.doc), (e: Error) => setMessage({ tone: "error", text: e.message }));
  }, [def]);

  if (!def) return <p>Not found, or you don&apos;t have access.</p>;
  if (!values) return <p className="text-muted" role="status">{message?.text ?? "Loading…"}</p>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      const r = await api<{ doc: Values }>(`/admin/globals/${def.slug}`, { method: "PUT", json: values });
      setValues(r.doc);
      setMessage({ tone: "ok", text: "Saved. The website updates in a few seconds." });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors);
        setMessage({ tone: "error", text: err.message });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <p className="eyebrow">{def.group}</p>
      <h1 className="display mt-1 text-[40px] text-navy-900">{def.label}</h1>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-4 rounded-[10px] p-4 font-semibold ${message.tone === "ok" ? "bg-success-soft text-success" : "bg-danger/10 text-danger"}`}>{message.text}</p>
      )}
      <div className="card mt-6 grid max-w-4xl gap-6 p-6">
        {def.fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((s) => ({ ...s!, [f.name]: v }))} errors={errors} path={f.name} />
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 max-w-4xl border-t border-line bg-paper/95 py-4 backdrop-blur">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
