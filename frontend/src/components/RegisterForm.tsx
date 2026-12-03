"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import { registrationSports } from "@/lib/site";

type Errors = Record<string, string>;

/**
 * Phase 0: validates in the browser only. Nothing is sent or stored, and the
 * page says so. Phase 2 connects it to the registration API, OTP and Player ID.
 * Aadhaar is deliberately not collected here (Blueprint §3).
 */
/** email and whatsapp come from Site settings in the admin. */
export function RegisterForm({ t, email, whatsapp }: { t: Dictionary; email: string; whatsapp: string }) {
  const r = t.register;
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function validate(form: HTMLFormElement): Errors {
    const data = new FormData(form);
    const e: Errors = {};
    const required = ["fullName", "dob", "gender", "state", "district", "school", "sport", "guardianName", "guardianPhone"];
    for (const name of required) if (!String(data.get(name) ?? "").trim()) e[name] = r.errors.required;
    const phone = String(data.get("guardianPhone") ?? "").replace(/\D/g, "");
    if (!e.guardianPhone && !/^[6-9]\d{9}$/.test(phone)) e.guardianPhone = r.errors.phone;
    const email = String(data.get("email") ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = r.errors.email;
    if (!data.get("terms")) e.terms = r.errors.terms;
    return e;
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const e = validate(form);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setDone(true);
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null;
  const a11y = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  if (done) {
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto text-success" size={44} aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-navy-900">{r.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-lg text-ink-soft">{r.successBody}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="btn btn-primary" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>{r.whatsapp}</a>
          <a className="btn btn-outline" href={`mailto:${email}`}>{email}</a>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="card grid gap-8 p-6 md:p-8">
      <p className="flex gap-3 rounded-[10px] bg-royal-50 p-4 text-[15px] text-navy-800">
        <Info size={20} className="mt-0.5 shrink-0 text-royal-600" aria-hidden />
        {r.notLive}
      </p>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.athlete}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="fullName">{r.fields.fullName}</label>
          <input className="field-input" autoComplete="name" {...a11y("fullName")} />
          {err("fullName")}
        </div>
        <div>
          <label className="field-label" htmlFor="dob">{r.fields.dob}</label>
          <input className="field-input" type="date" autoComplete="bday" {...a11y("dob")} />
          {err("dob")}
        </div>
        <div>
          <label className="field-label" htmlFor="gender">{r.fields.gender}</label>
          <select className="field-input" defaultValue="" {...a11y("gender")}>
            <option value="" disabled>{r.select}</option>
            {r.genders.map((g) => <option key={g}>{g}</option>)}
          </select>
          {err("gender")}
        </div>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="photo">{r.fields.photo}</label>
          <input className="field-input file:mr-3 file:rounded-md file:border-0 file:bg-royal-50 file:px-3 file:py-1.5 file:font-semibold file:text-royal-700" type="file" accept="image/jpeg,image/png" id="photo" name="photo" aria-describedby="photo-hint" />
          <p id="photo-hint" className="field-hint">{r.fields.photoHint}</p>
        </div>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.school}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="school">{r.fields.school}</label>
          <input className="field-input" autoComplete="organization" {...a11y("school")} />
          {err("school")}
        </div>
        <div>
          <label className="field-label" htmlFor="board">{r.fields.board}</label>
          <select className="field-input" defaultValue="" id="board" name="board">
            <option value="">{r.select}</option>
            {r.boards.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="sport">{r.fields.sport}</label>
          <select className="field-input" defaultValue="" {...a11y("sport")}>
            <option value="" disabled>{r.select}</option>
            {registrationSports.map((s) => <option key={s} value={s}>{t.sports[s]}</option>)}
          </select>
          {err("sport")}
        </div>
        <div>
          <label className="field-label" htmlFor="state">{r.fields.state}</label>
          <select className="field-input" defaultValue="" {...a11y("state")}>
            <option value="" disabled>{r.select}</option>
            {r.states.map((s) => <option key={s}>{s}</option>)}
          </select>
          {err("state")}
        </div>
        <div>
          <label className="field-label" htmlFor="district">{r.fields.district}</label>
          <input className="field-input" autoComplete="address-level2" {...a11y("district")} />
          {err("district")}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 text-lg font-bold text-navy-900">{r.sections.guardian}</legend>
        <div className="md:col-span-2">
          <label className="field-label" htmlFor="guardianName">{r.fields.guardianName}</label>
          <input className="field-input" {...a11y("guardianName")} />
          {err("guardianName")}
        </div>
        <div>
          <label className="field-label" htmlFor="guardianPhone">{r.fields.guardianPhone}</label>
          <input className="field-input" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} {...a11y("guardianPhone")} />
          {err("guardianPhone")}
        </div>
        <div>
          <label className="field-label" htmlFor="email">{r.fields.email}</label>
          <input className="field-input" type="email" autoComplete="email" {...a11y("email")} />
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

      <button type="submit" className="btn btn-primary w-full md:w-auto md:justify-self-start">{r.submit}</button>
    </form>
  );
}
