"use client";

import { useEffect, useId, useState } from "react";
import Markdown from "react-markdown";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { api, ApiError, uploadUrl } from "./api";
import type { Field, Values } from "./types";

// One input per field type, driven by the backend's model definitions.
// Localized text fields show English and Hindi side by side.

// Form values are dynamic: their shape comes from the backend model definitions.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = { field: Field; value: any; onChange: (v: any) => void; errors: Record<string, string>; path: string };

function Label({ htmlFor, field, suffix }: { htmlFor?: string; field: Field; suffix?: string }) {
  return (
    <label htmlFor={htmlFor} className="field-label">
      {field.label}
      {suffix && <span className="font-normal text-muted"> · {suffix}</span>}
      {field.required && <span className="text-danger" aria-hidden> *</span>}
    </label>
  );
}

function Help({ field }: { field: Field }) {
  return field.help ? <p className="field-hint">{field.help}</p> : null;
}

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="field-error">{msg}</p> : null;
}

function TextBox({ id, field, value, onChange, error, lang }: { id: string; field: Field; value: string; onChange: (v: string) => void; error?: string; lang?: string }) {
  const common = {
    id,
    value: value ?? "",
    lang,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
    className: "field-input",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    maxLength: "maxLength" in field ? field.maxLength : undefined,
  };
  if (field.type === "textarea") return <textarea rows={3} {...common} />;
  if (field.type === "markdown") return <textarea rows={12} {...common} className="field-input font-mono text-[15px]" />;
  return <input type={field.type === "email" ? "email" : field.type === "url" ? "url" : "text"} {...common} />;
}

function MarkdownHelp({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mt-2">
      <button type="button" className="text-sm font-semibold text-royal-700 hover:underline" onClick={() => setShow((v) => !v)} aria-expanded={show}>
        {show ? "Hide preview" : "Preview"}
      </button>
      <span className="ml-3 text-sm text-muted">Markdown: ## Heading, **bold**, *italic*, - list, [link](https://…)</span>
      {show && (
        <div className="rich mt-3 rounded-[10px] border border-line bg-paper p-4">
          <Markdown>{text || "_Nothing yet._"}</Markdown>
        </div>
      )}
    </div>
  );
}

function Localized({ field, value, onChange, errors, path }: Props) {
  const id = useId();
  const v = (value ?? {}) as { en?: string; hi?: string };
  return (
    <fieldset>
      <legend className="sr-only">{field.label}</legend>
      <div className="grid gap-4 lg:grid-cols-2">
        {(["en", "hi"] as const).map((l) => (
          <div key={l}>
            <Label htmlFor={`${id}-${l}`} field={l === "hi" ? { ...field, required: false } : field} suffix={l === "en" ? "English" : "हिन्दी"} />
            <TextBox id={`${id}-${l}`} field={field} lang={l} value={v[l] ?? ""} onChange={(x) => onChange({ ...v, [l]: x })} error={errors[`${path}.${l}`]} />
            <Err id={`${id}-${l}-err`} msg={errors[`${path}.${l}`]} />
            {field.type === "markdown" && <MarkdownHelp text={v[l] ?? ""} />}
          </div>
        ))}
      </div>
      <Help field={field} />
    </fieldset>
  );
}

// ── Relations ──────────────────────────────────────────────────────────────
const optionCache = new Map<string, Promise<{ id: string; title: string }[]>>();
function loadOptions(collection: string) {
  if (!optionCache.has(collection)) {
    optionCache.set(
      collection,
      api<{ docs: { id: string; title: string }[] }>(`/admin/${collection}?limit=200`).then((r) => r.docs),
    );
  }
  return optionCache.get(collection)!;
}

function Relation({ field, value, onChange, errors, path }: Props & { field: Extract<Field, { type: "relation" }> }) {
  const id = useId();
  const [options, setOptions] = useState<{ id: string; title: string }[]>([]);
  useEffect(() => {
    loadOptions(field.to).then(setOptions, () => setOptions([]));
  }, [field.to]);
  const err = errors[path];
  if (field.many) {
    const selected: string[] = value ?? [];
    return (
      <fieldset>
        <legend className="field-label">{field.label}</legend>
        <div className="grid max-h-56 gap-1 overflow-y-auto rounded-[10px] border border-line p-3 sm:grid-cols-2">
          {options.map((o) => (
            <label key={o.id} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                className="size-5"
                checked={selected.includes(o.id)}
                onChange={(e) => onChange(e.target.checked ? [...selected, o.id] : selected.filter((x) => x !== o.id))}
              />
              {o.title}
            </label>
          ))}
        </div>
        <Help field={field} />
        <Err id={`${id}-err`} msg={err} />
      </fieldset>
    );
  }
  return (
    <div>
      <Label htmlFor={id} field={field} />
      <select id={id} className="field-input" value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} aria-invalid={err ? true : undefined}>
        <option value="">— None —</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.title}</option>
        ))}
      </select>
      <Help field={field} />
      <Err id={`${id}-err`} msg={err} />
    </div>
  );
}

// ── Uploads ────────────────────────────────────────────────────────────────
type UploadDoc = { id: string; filename: string; url?: string | null; title?: { en?: string } | string; alt?: { en?: string } };

export function UploadForm({ kind, onDone }: { kind: "media" | "files"; onDone: (doc: UploadDoc) => void }) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [en, setEn] = useState("");
  const [hi, setHi] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textName = kind === "media" ? "alt" : "title";

  const submit = async () => {
    if (!file) return setError("Choose a file first.");
    if (kind === "media" && !en.trim()) return setError("Alt text (English) is required.");
    const fd = new FormData();
    fd.append(`${textName}.en`, en);
    fd.append(`${textName}.hi`, hi);
    fd.append("file", file);
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ doc: UploadDoc }>(`/admin/${kind}/upload`, { method: "POST", body: fd });
      optionCache.delete(kind);
      onDone(r.doc);
      setFile(null);
      setEn("");
      setHi("");
    } catch (e) {
      setError(e instanceof ApiError ? Object.values(e.errors)[0] ?? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-3 rounded-[10px] border border-dashed border-line bg-paper p-4">
      <div>
        <label htmlFor={`${id}-file`} className="field-label">{kind === "media" ? "Image (JPG, PNG, WebP, up to 15 MB)" : "Document (PDF, Word, Excel, up to 25 MB)"}</label>
        <input id={`${id}-file`} type="file" accept={kind === "media" ? "image/jpeg,image/png,image/webp,image/avif" : ".pdf,.doc,.docx,.xls,.xlsx"} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-[15px]" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-en`} className="field-label">{kind === "media" ? "Alt text · English" : "Title · English"}{kind === "media" && <span className="text-danger"> *</span>}</label>
          <input id={`${id}-en`} className="field-input" value={en} onChange={(e) => setEn(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-hi`} className="field-label">{kind === "media" ? "Alt text · हिन्दी" : "Title · हिन्दी"}</label>
          <input id={`${id}-hi`} lang="hi" className="field-input" value={hi} onChange={(e) => setHi(e.target.value)} />
        </div>
      </div>
      {kind === "media" && <p className="field-hint">Describe what the photo shows, for people using screen readers.</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      <div>
        <button type="button" className="btn btn-primary" onClick={submit} disabled={busy}>
          <Upload size={18} aria-hidden /> {busy ? "Uploading…" : "Upload"}
        </button>
      </div>
    </div>
  );
}

const docCache = new Map<string, Promise<UploadDoc | null>>();
function loadDoc(kind: string, id: string) {
  const key = `${kind}:${id}`;
  if (!docCache.has(key)) docCache.set(key, api<{ doc: UploadDoc }>(`/admin/${kind}/${id}`).then((r) => r.doc, () => null));
  return docCache.get(key)!;
}

function UploadInput({ field, value, onChange, errors, path }: Props & { field: Extract<Field, { type: "upload" }> }) {
  const id = useId();
  // The loaded record is kept with the id it belongs to, so a changed or cleared
  // value never shows the previous file.
  const [loaded, setLoaded] = useState<{ id: string; doc: UploadDoc | null } | null>(null);
  const [options, setOptions] = useState<{ id: string; title: string }[]>([]);
  const [mode, setMode] = useState<"none" | "pick" | "upload">("none");
  useEffect(() => {
    if (!value) return;
    let live = true;
    loadDoc(field.to, value).then((d) => live && setLoaded({ id: value, doc: d }));
    return () => {
      live = false;
    };
  }, [value, field.to]);
  const doc = value && loaded && loaded.id === value ? loaded.doc : null;
  useEffect(() => {
    if (mode === "pick") loadOptions(field.to).then(setOptions);
  }, [mode, field.to]);
  const err = errors[path];
  const name = doc ? (typeof doc.title === "object" ? doc.title?.en : doc.title) || doc.filename : null;

  return (
    <div>
      <p className="field-label" id={`${id}-label`}>
        {field.label}
        {field.required && <span className="text-danger" aria-hidden> *</span>}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {doc && field.to === "media" && (
          // Admin preview: original file, small.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={uploadUrl("media", doc)} alt={doc.alt?.en ?? ""} className="h-20 w-28 rounded-[8px] border border-line object-cover" />
        )}
        {doc && field.to === "files" && (
          <a href={uploadUrl("files", doc)} className="font-semibold text-royal-700 underline">{name}</a>
        )}
        {!doc && <span className="text-muted">Nothing selected</span>}
        <button type="button" className="btn btn-outline !min-h-11" onClick={() => setMode(mode === "upload" ? "none" : "upload")}>Upload new</button>
        <button type="button" className="btn btn-outline !min-h-11" onClick={() => setMode(mode === "pick" ? "none" : "pick")}>Choose existing</button>
        {value && <button type="button" className="btn btn-outline !min-h-11" onClick={() => onChange(null)}>Remove</button>}
      </div>
      {mode === "pick" && (
        <div className="mt-3">
          <label htmlFor={`${id}-pick`} className="sr-only">Choose existing</label>
          <select id={`${id}-pick`} className="field-input" value={value ?? ""} onChange={(e) => { onChange(e.target.value || null); setMode("none"); }}>
            <option value="">— Choose —</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>{o.title}</option>
            ))}
          </select>
        </div>
      )}
      {mode === "upload" && (
        <div className="mt-3">
          <UploadForm kind={field.to} onDone={(d) => { docCache.set(`${field.to}:${d.id}`, Promise.resolve(d)); onChange(d.id); setMode("none"); }} />
        </div>
      )}
      <Help field={field} />
      <Err id={`${id}-err`} msg={err} />
    </div>
  );
}

// ── Arrays ─────────────────────────────────────────────────────────────────
function ArrayInput({ field, value, onChange, errors, path }: Props & { field: Extract<Field, { type: "array" }> }) {
  const rows: Values[] = value ?? [];
  const set = (i: number, row: Values) => onChange(rows.map((r, j) => (j === i ? row : r)));
  const move = (i: number, d: number) => {
    const next = [...rows];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const canAdd = field.max === undefined || rows.length < field.max;
  return (
    <fieldset className="rounded-[12px] border border-line p-4">
      <legend className="px-1 font-semibold">{field.label}</legend>
      <Help field={field} />
      {errors[path] && <p className="field-error">{errors[path]}</p>}
      <ol className="mt-3 grid gap-4">
        {rows.map((row, i) => (
          <li key={row.id ?? `new-${i}`} className="rounded-[10px] bg-paper p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-muted">#{i + 1}</span>
              <span className="flex gap-1">
                <button type="button" className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white disabled:opacity-40" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${i + 1} up`}><ArrowUp size={18} aria-hidden /></button>
                <button type="button" className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white disabled:opacity-40" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move item ${i + 1} down`}><ArrowDown size={18} aria-hidden /></button>
                <button type="button" className="inline-flex size-11 items-center justify-center rounded-md text-danger hover:bg-white" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Remove item ${i + 1}`}><Trash2 size={18} aria-hidden /></button>
              </span>
            </div>
            <div className="grid gap-4">
              {field.fields.map((f) => (
                <FieldInput key={f.name} field={f} value={row[f.name]} onChange={(v) => set(i, { ...row, [f.name]: v })} errors={errors} path={`${path}.${i}.${f.name}`} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      {canAdd && (
        <button type="button" className="btn btn-outline mt-4 !min-h-11" onClick={() => onChange([...rows, {}])}>
          <Plus size={18} aria-hidden /> Add
        </button>
      )}
    </fieldset>
  );
}

// ── Dispatcher ─────────────────────────────────────────────────────────────
export function FieldInput(props: Props) {
  const { field, value, onChange, errors, path } = props;
  const id = useId();
  const err = errors[path];
  const described = err ? `${id}-err` : undefined;
  // Filled in by the backend (Player ID, references): shown, not edited.
  if (field.readOnly) {
    return (
      <div>
        <p className="field-label">{field.label}</p>
        <p className="font-mono text-[15px] font-semibold text-navy-900">{value ? String(value) : "—"}</p>
        <Help field={field} />
      </div>
    );
  }
  switch (field.type) {
    case "text":
    case "textarea":
    case "markdown":
    case "email":
    case "url":
      if (field.localized) return <Localized {...props} />;
      return (
        <div>
          <Label htmlFor={id} field={field} />
          <TextBox id={id} field={field} value={value ?? ""} onChange={onChange} error={err} />
          <Help field={field} />
          <Err id={`${id}-err`} msg={err} />
        </div>
      );
    case "slug":
      return (
        <div>
          <Label htmlFor={id} field={field} />
          <input id={id} className="field-input font-mono" value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-invalid={err ? true : undefined} aria-describedby={described} />
          <p className="field-hint">Lowercase letters, numbers and hyphens. Leave empty to fill from the English {field.from}.</p>
          <Err id={`${id}-err`} msg={err} />
        </div>
      );
    case "number":
      return (
        <div>
          <Label htmlFor={id} field={field} />
          <input id={id} type="number" inputMode="numeric" className="field-input max-w-48" min={field.min} max={field.max} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} aria-invalid={err ? true : undefined} aria-describedby={described} />
          <Help field={field} />
          <Err id={`${id}-err`} msg={err} />
        </div>
      );
    case "date":
      return (
        <div>
          <Label htmlFor={id} field={field} />
          <input id={id} type="date" className="field-input max-w-60" value={value ? String(value).slice(0, 10) : ""} onChange={(e) => onChange(e.target.value || null)} aria-invalid={err ? true : undefined} aria-describedby={described} />
          <Help field={field} />
          <Err id={`${id}-err`} msg={err} />
        </div>
      );
    case "checkbox":
      return (
        <div>
          <label htmlFor={id} className="flex min-h-11 items-center gap-3 font-semibold">
            <input id={id} type="checkbox" className="size-5" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
            {field.label}
          </label>
          <Help field={field} />
        </div>
      );
    case "select":
      return (
        <div>
          <Label htmlFor={id} field={field} />
          <select id={id} className="field-input" value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} aria-invalid={err ? true : undefined} aria-describedby={described}>
            {!field.required && <option value="">— None —</option>}
            {field.required && !value && <option value="">— Choose —</option>}
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <Help field={field} />
          <Err id={`${id}-err`} msg={err} />
        </div>
      );
    case "relation":
      return <Relation {...props} field={field} />;
    case "upload":
      return <UploadInput {...props} field={field} />;
    case "array":
      return <ArrayInput {...props} field={field} />;
  }
}

/** Default values for a new document. */
export function blank(fields: Field[]): Values {
  const out: Values = {};
  for (const f of fields) {
    if (f.type === "checkbox") out[f.name] = f.default ?? false;
    else if (f.type === "select" && f.default) out[f.name] = f.default;
    else if (f.type === "number" && f.default !== undefined) out[f.name] = f.default;
    else if (f.type === "array") out[f.name] = [];
    else if (f.type === "date" && f.required) out[f.name] = new Date().toISOString().slice(0, 10);
  }
  return out;
}
