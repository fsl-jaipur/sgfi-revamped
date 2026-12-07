"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Info } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import type { ChampionshipCategory } from "@/lib/types";
import { sendEntry, type EntryErrorCode } from "@/app/[locale]/championships/[slug]/actions";

type Errors = Record<string, string>;

const PLAYER_ID = /^SGFI-[A-Z]{2}-\d{4}-\d{6}$/;

/**
 * Championship entry with the athlete's Player ID and date of birth. Checked
 * in the browser, then by the backend (identity, category rules, deadline).
 * No payment is taken; SGFI confirms entries in the admin panel.
 */
export function EntryForm({ t, slug, categories, registerHref }: { t: Dictionary; slug: string; categories: ChampionshipCategory[]; registerHref: string }) {
  const e = t.championships.entry;
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null | undefined>(undefined);
  const [closed, setClosed] = useState(false);
  const [pending, startTransition] = useTransition();

  function validate(data: FormData): Errors {
    const out: Errors = {};
    for (const k of ["category", "playerId", "dob", "phone"]) if (!String(data.get(k) ?? "").trim()) out[k] = e.errors.required;
    const id = String(data.get("playerId") ?? "").trim().toUpperCase();
    if (id && !PLAYER_ID.test(id)) out.playerId = e.errors.invalid;
    const phone = String(data.get("phone") ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!out.phone && !/^[6-9]\d{9}$/.test(phone)) out.phone = e.errors.phone;
    const mail = String(data.get("email") ?? "").trim();
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) out.email = e.errors.email;
    return out;
  }

  function show(form: HTMLFormElement, errs: Errors) {
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    data.set("playerId", String(data.get("playerId") ?? "").trim().toUpperCase());
    setBanner(null);
    const errs = validate(data);
    show(form, errs);
    if (Object.keys(errs).length) return;
    startTransition(async () => {
      const result = await sendEntry(data);
      if (result.status === "sent") return setSent(result.reference);
      if (result.status === "invalid") {
        const message = (code: EntryErrorCode) => e.errors[code] ?? e.errors.invalid;
        show(form, Object.fromEntries(Object.entries(result.errors).map(([k, code]) => [k, message(code)])));
        if (!Object.keys(result.errors).length) setBanner(e.errors.failed);
        return;
      }
      if (result.status === "duplicate") return setBanner(e.errors.duplicate.replace("{ref}", result.reference ?? "—"));
      if (result.status === "closed") return setClosed(true);
      setBanner(result.status === "rate" ? e.errors.rate : e.errors.failed);
    });
  }

  if (closed) return <p className="card p-6 text-ink-soft" role="status">{e.closed}</p>;

  if (sent !== undefined) {
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-success" size={44} aria-hidden />
        <p className="mx-auto mt-4 max-w-lg text-lg font-semibold text-navy-900">{e.success.replace("{ref}", sent ?? "—")}</p>
        <button type="button" className="btn btn-outline mt-6" onClick={() => { setSent(undefined); setErrors({}); }}>{e.another}</button>
      </div>
    );
  }

  const err = (name: string) => (errors[name] ? <p id={`entry-${name}-error`} className="field-error">{errors[name]}</p> : null);
  const a11y = (name: string, hint?: string) => ({
    id: `entry-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": [errors[name] ? `entry-${name}-error` : null, hint].filter(Boolean).join(" ") || undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="card grid gap-6 p-6 md:p-8" aria-busy={pending}>
      <p className="flex gap-3 rounded-[10px] bg-royal-50 p-4 text-[15px] text-navy-800">
        <Info size={20} className="mt-0.5 shrink-0 text-royal-600" aria-hidden />
        <span>
          {e.noPlayerId}{" "}
          <Link href={registerHref} className="font-semibold text-royal-700 underline">{e.registerLink}</Link>
        </span>
      </p>

      <input type="hidden" name="championship" value={slug} />
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="hidden">
        <label htmlFor="entry-website">Website</label>
        <input id="entry-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="entry-category">{e.category}</label>
          <select className="field-input" defaultValue="" {...a11y("category")}>
            <option value="" disabled>{e.choose}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {err("category")}
        </div>
        <div>
          <label className="field-label" htmlFor="entry-playerId">{e.playerId}</label>
          <input className="field-input font-mono uppercase placeholder:normal-case" maxLength={24} autoComplete="off" spellCheck={false} placeholder={e.playerIdHint} {...a11y("playerId")} />
          {err("playerId")}
        </div>
        <div>
          <label className="field-label" htmlFor="entry-dob">{e.dob}</label>
          <input className="field-input" type="date" max={new Date().toISOString().slice(0, 10)} {...a11y("dob")} />
          {err("dob")}
        </div>
        <div>
          <label className="field-label" htmlFor="entry-phone">{e.phone}</label>
          <input className="field-input" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} {...a11y("phone")} />
          {err("phone")}
        </div>
        <div>
          <label className="field-label" htmlFor="entry-email">{e.email}</label>
          <input className="field-input" type="email" autoComplete="email" maxLength={120} {...a11y("email")} />
          {err("email")}
        </div>
      </div>

      {banner && <p role="alert" className="rounded-[10px] bg-danger/10 p-4 font-semibold text-danger">{banner}</p>}
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? e.sending : e.submit}</button>
      </div>
    </form>
  );
}
