import type { Locale } from "@/i18n/config";

/** "Page {n} of {total}" + { n: 1, total: 3 } -> "Page 1 of 3" */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

const tag = (locale: Locale) => (locale === "hi" ? "hi-IN" : "en-IN");

export function formatDate(value: string | null | undefined, locale: Locale, style: "long" | "short" = "long") {
  if (!value) return "";
  return new Intl.DateTimeFormat(tag(locale), {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

/** "12–15 March 2026", or a single date, or "" when neither is set. */
export function formatRange(start: string | null | undefined, end: string | null | undefined, locale: Locale) {
  if (!start) return "";
  if (!end || end.slice(0, 10) === start.slice(0, 10)) return formatDate(start, locale);
  return `${formatDate(start, locale, "short")} – ${formatDate(end, locale, "short")}`;
}
