// Contact-form validation, shared by the browser (instant feedback) and the
// server action (the check that counts).

export type ContactField = "name" | "email" | "phone" | "subject" | "message";
export type ContactErrorKey = "required" | "email" | "phone" | "message";
export type ContactValues = Record<ContactField, string>;

export const CONTACT_LIMITS = { name: 80, email: 120, phone: 15, subject: 40, message: 3000 } as const;

export function validateContact(v: ContactValues): Partial<Record<ContactField, ContactErrorKey>> {
  const errors: Partial<Record<ContactField, ContactErrorKey>> = {};
  if (!v.name.trim()) errors.name = "required";
  if (!v.email.trim()) errors.email = "required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = "email";
  const digits = v.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  if (v.phone.trim() && !/^[6-9]\d{9}$/.test(digits)) errors.phone = "phone";
  if (!v.subject.trim()) errors.subject = "required";
  if (v.message.trim().length < 10) errors.message = v.message.trim() ? "message" : "required";
  return errors;
}

export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<ContactField, ContactErrorKey>>; values: ContactValues }
  | { status: "rate" | "failed"; values: ContactValues }
  | { status: "sent" };
