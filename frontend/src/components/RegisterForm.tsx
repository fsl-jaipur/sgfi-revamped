"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Info } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n/config";
import { boardValues, genderValues, indianStates } from "@/lib/site";
import { sendRegistration, type RegisterErrorCode } from "@/app/[locale]/register/actions";

type Errors = Record<string, string>;
type Sport = { slug: string; name: string };

const MAX_PHOTO = 2 * 1024 * 1024;

/**
 * Athlete registration. Checked in the browser first, then sent by a server
 * action to the backend, which checks again, stores it for SGFI's admin panel
 * and emails SGFI. Aadhaar is deliberately not collected (Blueprint §3).
 * Sports are the games in the CMS; email and WhatsApp come from Site settings.
 */
export function RegisterForm({ t, locale, sports, email, whatsapp }: { t: Dictionary; locale: Locale; sports: Sport[]; email: string; whatsapp: string }) {
  const r = t.register;
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null | undefined>(undefined);
  const [pending, startTransition] = useTransition();

  function validate(data: FormData): Errors {
    const e: Errors = {};
    const required = ["fullName", "dob", "gender", "school", "sport", "state", "district", "guardianName", "guardianPhone"];
    for (const name of required) if (!String(data.get(name) ?? "").trim()) e[name] = r.errors.required;
    const dob = String(data.get("dob") ?? "");
    if (dob && !e.dob && (new Date(dob) > new Date() || Number(dob.slice(0, 4)) < 1950)) e.dob = r.errors.date;
    const phone = String(data.get("guardianPhone") ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!e.guardianPhone && !/^[6-9]\d{9}$/.test(phone)) e.guardianPhone = r.errors.phone;
    const mail = String(data.get("email") ?? "").trim();
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) e.email = r.errors.email;
    const photo = data.get("photo");
    if (photo instanceof File && photo.size > 0 && (photo.size > MAX_PHOTO || !["image/jpeg", "image/png"].includes(photo.type))) e.photo = r.errors.photo;
    if (!data.get("terms")) e.terms = r.errors.terms;
    return e;
  }

  function show(form: HTMLFormElement, e: Errors) {
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    setBanner(null);
    const e = validate(data);
    show(form, e);
    if (Object.keys(e).length) return;

    // Called directly (not as <form action>), so the form keeps what was typed if sending fails.
    startTransition(async () => {
      const result = await sendRegistration(data);
      if (result.status === "sent") return setReference(result.reference);
      if (result.status === "invalid") {
        const message = (code: RegisterErrorCode) => r.errors[code] ?? r.errors.invalid;
        show(form, Object.fromEntries(Object.entries(result.errors).map(([k, code]) => [k, message(code)])));
        if (!Object.keys(result.errors).length) setBanner(r.errors.failed);
        return;
      }
      setBanner(result.status === "rate" ? r.errors.rate : r.errors.failed);
    });
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null;
  const a11y = (name: string, hint?: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": [errors[name] ? `${name}-error` : null, hint].filter(Boolean).join(" ") || undefined,
  });

  if (reference !== undefined) {
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-success" size={44} aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-navy-900">{r.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-lg text-ink-soft">{r.successBody}</p>
        {reference && (
          <p className="mt-4">
            <span className="block text-sm text-muted">{r.reference}</span>
            <span className="text-2xl font-bold tracking-wide text-navy-900">{reference}</span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="btn btn-primary" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>{r.whatsapp}</a>
          <a className="btn btn-outline" href={`mailto:${email}`}>{email}</a>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="card grid gap-8 p-6 md:p-8" aria-busy={pending}>
      <p className="flex gap-3 rounded-[10px] bg-royal-50 p-4 text-[15px] text-navy-800">
        <Info size={20} className="mt-0.5 shrink-0 text-royal-600" aria-hidden />
        {r.privacyNote}
      </p>

      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="hidden">
        <label htmlFor="rf-website">Website</label>
        <input id="rf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.athlete}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="fullName">{r.fields.fullName}</label>
          <input className="field-input" autoComplete="name" maxLength={100} {...a11y("fullName")} />
          {err("fullName")}
        </div>
        <div>
          <label className="field-label" htmlFor="dob">{r.fields.dob}</label>
          <input className="field-input" type="date" autoComplete="bday" max={new Date().toISOString().slice(0, 10)} {...a11y("dob")} />
          {err("dob")}
        </div>
        <div>
          <label className="field-label" htmlFor="gender">{r.fields.gender}</label>
          <select className="field-input" defaultValue="" {...a11y("gender")}>
            <option value="" disabled>{r.select}</option>
            {genderValues.map((g, i) => <option key={g} value={g}>{r.genders[i]}</option>)}
          </select>
          {err("gender")}
        </div>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="photo">{r.fields.photo}</label>
          <input
            className="field-input file:mr-3 file:rounded-md file:border-0 file:bg-royal-50 file:px-3 file:py-1.5 file:font-semibold file:text-royal-700"
            type="file"
            accept="image/jpeg,image/png"
            {...a11y("photo", "photo-hint")}
          />
          <p id="photo-hint" className="field-hint">{r.fields.photoHint}</p>
          {err("photo")}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.school}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="school">{r.fields.school}</label>
          <input className="field-input" autoComplete="organization" maxLength={150} {...a11y("school")} />
          {err("school")}
        </div>
        <div>
          <label className="field-label" htmlFor="board">{r.fields.board}</label>
          <select className="field-input" defaultValue="" {...a11y("board")}>
            <option value="">{r.select}</option>
            {boardValues.map((b, i) => <option key={b} value={b}>{r.boards[i]}</option>)}
          </select>
          {err("board")}
        </div>
        <div>
          <label className="field-label" htmlFor="sport">{r.fields.sport}</label>
          <select className="field-input" defaultValue="" {...a11y("sport")}>
            <option value="" disabled>{r.select}</option>
            {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
          {err("sport")}
        </div>
        <div>
          <label className="field-label" htmlFor="state">{r.fields.state}</label>
          <select className="field-input" defaultValue="" {...a11y("state")}>
            <option value="" disabled>{r.select}</option>
            {indianStates.map((s) => <option key={s.en} value={s.en}>{locale === "hi" ? s.hi : s.en}</option>)}
          </select>
          {err("state")}
        </div>
        <div>
          <label className="field-label" htmlFor="district">{r.fields.district}</label>
          <input className="field-input" autoComplete="address-level2" maxLength={60} {...a11y("district")} />
          {err("district")}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.guardian}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="guardianName">{r.fields.guardianName}</label>
          <input className="field-input" maxLength={100} {...a11y("guardianName")} />
          {err("guardianName")}
        </div>
        <div>
          <label className="field-label" htmlFor="guardianPhone">{r.fields.guardianPhone}</label>
          <input className="field-input" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} {...a11y("guardianPhone")} />
          {err("guardianPhone")}
        </div>
        <div>
          <label className="field-label" htmlFor="email">{r.fields.email}</label>
          <input className="field-input" type="email" autoComplete="email" maxLength={120} {...a11y("email")} />
          {err("email")}
        </div>
      </fieldset>

      <div>
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" className="mt-1 size-5 accent-royal-600" {...a11y("terms")} />
          {r.fields.terms}
        </label>
        {err("terms")}
      </div>

      {banner && <p role="alert" className="rounded-[10px] bg-danger/10 p-4 font-semibold text-danger">{banner}</p>}

      <button type="submit" className="btn btn-primary w-full md:w-auto md:justify-self-start" disabled={pending}>
        {pending ? r.sending : r.submit}
      </button>
    </form>
  );
}
