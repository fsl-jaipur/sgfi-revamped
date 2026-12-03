"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { sendContact } from "@/app/[locale]/contact/actions";
import { CONTACT_LIMITS, validateContact, type ContactField, type ContactState, type ContactValues } from "@/lib/contact";
import type { Dictionary } from "@/i18n/config";

const EMPTY: ContactValues = { name: "", email: "", phone: "", subject: "", message: "" };

export function ContactForm({ c }: { c: Dictionary["contact"] }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<ReturnType<typeof validateContact>>({});

  if (state.status === "sent") {
    return (
      <div role="status" className="card flex items-start gap-3 p-6 text-success">
        <CheckCircle2 size={24} aria-hidden className="mt-0.5 shrink-0" />
        <p className="text-ink">{c.sent}</p>
      </div>
    );
  }

  const values = "values" in state ? state.values : EMPTY;
  const errors = { ...(state.status === "invalid" ? state.errors : {}), ...clientErrors };
  const banner = state.status === "rate" ? c.errors.rate : state.status === "failed" ? c.errors.failed : null;

  const field = (name: ContactField, input: React.ReactNode) => (
    <div>
      <label htmlFor={`cf-${name}`} className="field-label">{c.fields[name]}</label>
      {input}
      {errors[name] && <p id={`cf-${name}-err`} className="field-error">{c.errors[errors[name]!]}</p>}
    </div>
  );
  const common = (name: ContactField) => ({
    id: `cf-${name}`,
    name,
    defaultValue: values[name],
    maxLength: CONTACT_LIMITS[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-err` : undefined,
    className: "field-input",
  });

  return (
    <form
      // React resets a form after its action runs; re-key so returned values refill it.
      key={JSON.stringify(values)}
      action={action}
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const v = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(fd.get(k) ?? "")])) as ContactValues;
        const found = validateContact(v);
        setClientErrors(found);
        if (Object.keys(found).length) {
          e.preventDefault();
          const first = Object.keys(found)[0];
          (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
        }
      }}
    >
      {banner && <p role="alert" className="rounded-[10px] bg-danger/10 p-4 font-semibold text-danger">{banner}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", <input type="text" autoComplete="name" required {...common("name")} />)}
        {field("email", <input type="email" autoComplete="email" required {...common("email")} />)}
        {field("phone", <input type="tel" autoComplete="tel" inputMode="tel" {...common("phone")} />)}
        {field(
          "subject",
          <select required {...common("subject")}>
            {c.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>,
        )}
      </div>
      {field("message", <textarea rows={6} required {...common("message")} />)}
      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? c.sending : c.send}
        </button>
      </div>
    </form>
  );
}
