"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { api, ApiError, uploadUrl, type FieldErrors } from "../../../_lib/api";
import { useMeta } from "../../../_lib/meta";
import { FieldInput, UploadForm, blank } from "../../../_lib/fields";
import { SITE_PATHS, type Values } from "../../../_lib/types";

const savedText = (status?: string | null) =>
  status === "draft" ? "Draft saved. It isn't on the website." : "Saved. The website updates in a few seconds.";

export default function EditPage() {
  const { collection, id } = useParams<{ collection: string; id: string }>();
  const { collections } = useMeta();
  const router = useRouter();
  const searchParams = useSearchParams();
  const def = collections.find((c) => c.slug === collection);
  const isNew = id === "new";
  const [values, setValues] = useState<Values | null>(isNew && def ? blank(def.fields) : null);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  // After a create, the page moves to the new record's URL with ?saved=<status>; say so there.
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(() => {
    const saved = searchParams.get("saved");
    return saved ? { tone: "ok", text: savedText(saved) } : null;
  });
  const [busy, setBusy] = useState(false);

  // Drop ?saved= from the address bar so a reload doesn't repeat the message.
  useEffect(() => {
    if (searchParams.get("saved")) history.replaceState(null, "", location.pathname);
  }, [searchParams]);

  useEffect(() => {
    if (!def || isNew) return;
    api<{ doc: Values }>(`/admin/${def.slug}/${id}`).then((r) => setValues(r.doc), (e: Error) => setMessage({ tone: "error", text: e.message }));
  }, [def, id, isNew]);

  if (!def || (isNew && def.noCreate)) return <p>Not found, or you don&apos;t have access.</p>;
  const back = (
    <Link href={`/admin/${def.slug}/`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-royal-700">
      <ArrowLeft size={18} aria-hidden /> {def.label}
    </Link>
  );

  // New upload (image or document): the file form comes first.
  if (isNew && def.upload) {
    const kind = def.upload === "image" ? "media" : "files";
    return (
      <>
        {back}
        <h1 className="display mt-2 text-[36px] text-navy-900">Upload {def.singular.toLowerCase()}</h1>
        <div className="card mt-6 max-w-3xl p-6">
          <UploadForm kind={kind} onDone={(doc) => router.replace(`/admin/${def.slug}/${doc.id}/`)} />
        </div>
      </>
    );
  }
  if (!values) return <>{back}{message ? <p className="mt-4 text-danger">{message.text}</p> : <p className="mt-4 text-muted" role="status">Loading…</p>}</>;

  const save = async (status?: "draft" | "published") => {
    setBusy(true);
    setMessage(null);
    setErrors({});
    const body: Values = { ...values, ...(status ? { status } : {}), ...(def.slug === "users" && password ? { password } : {}) };
    try {
      const r = isNew
        ? await api<{ doc: Values; note?: string }>(`/admin/${def.slug}`, { method: "POST", json: body })
        : await api<{ doc: Values; note?: string }>(`/admin/${def.slug}/${id}`, { method: "PATCH", json: body });
      setValues(r.doc);
      setPassword("");
      // The backend may add a note about what the save set off (e.g. a Player ID issued).
      setMessage({ tone: "ok", text: r.note ? `${savedText(status)} ${r.note}` : savedText(status) });
      if (isNew) router.replace(`/admin/${def.slug}/${r.doc.id}/?saved=${status ?? "1"}`);
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.errors);
        setMessage({ tone: "error", text: e.message });
        const first = Object.keys(e.errors)[0];
        if (first) requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      } else setMessage({ tone: "error", text: "Couldn't reach the server." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete this ${def.singular.toLowerCase()}? This can't be undone.`)) return;
    try {
      await api(`/admin/${def.slug}/${id}`, { method: "DELETE" });
      router.replace(`/admin/${def.slug}/`);
    } catch (e) {
      setMessage({ tone: "error", text: (e as Error).message });
    }
  };

  const sitePath = !isNew && values.slug && (!def.drafts || values.status === "published") ? SITE_PATHS[def.slug]?.(values) : null;
  const preview = def.upload && values.filename ? uploadUrl(def.upload === "image" ? "media" : "files", { filename: String(values.filename), url: values.url as string | undefined }) : null;

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(def.drafts ? "published" : undefined); }} noValidate>
      {back}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="display text-[36px] text-navy-900">{isNew ? `New ${def.singular.toLowerCase()}` : `Edit ${def.singular.toLowerCase()}`}</h1>
        {def.drafts && !isNew && (
          <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${values.status === "published" ? "bg-success-soft text-success" : "bg-gold-100 text-gold-600"}`}>
            {values.status === "published" ? "Published" : "Draft"}
          </span>
        )}
        {sitePath && (
          <a href={sitePath} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-royal-700">View on site <ExternalLink size={15} aria-hidden /></a>
        )}
      </div>

      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-4 rounded-[10px] p-4 font-semibold ${message.tone === "ok" ? "bg-success-soft text-success" : "bg-danger/10 text-danger"}`}>
          {message.text}
        </p>
      )}

      <div className="card mt-6 grid max-w-4xl gap-6 p-6">
        {preview && def.upload === "image" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="max-h-72 w-auto rounded-[10px] border border-line object-contain" />
        )}
        {preview && def.upload === "document" && <a href={preview} className="font-semibold text-royal-700 underline">{values.filename}</a>}
        {def.privatePhoto && typeof values.photo === "string" && (
          <figure>
            {/* Private file: loaded through the signed-in API, never a public URL. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/backend${values.photo}`} alt={`Photo of ${String(values[def.titleField] ?? "")}`} className="max-h-60 w-auto rounded-[10px] border border-line object-contain" />
            <figcaption className="field-hint">Photo sent with the registration. Visible to admins only.</figcaption>
          </figure>
        )}
        {def.fields.map((f) => (
          <FieldInput key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((s) => ({ ...s!, [f.name]: v }))} errors={errors} path={f.name} />
        ))}
        {def.slug === "users" && (
          <div>
            <label htmlFor="pw" className="field-label">{isNew ? "Password" : "New password (leave empty to keep)"}{isNew && <span className="text-danger"> *</span>}</label>
            <input id="pw" type="password" autoComplete="new-password" className="field-input max-w-md" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={errors.password ? true : undefined} />
            <p className="field-hint">At least 10 characters.</p>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 mt-6 flex max-w-4xl flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-4 backdrop-blur">
        {def.drafts ? (
          <>
            <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Publish"}</button>
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => save("draft")}>Save as draft</button>
          </>
        ) : (
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        )}
        {!isNew && (
          <button type="button" className="btn btn-outline ml-auto !text-danger" onClick={remove}>
            <Trash2 size={16} aria-hidden /> Delete
          </button>
        )}
      </div>
    </form>
  );
}
