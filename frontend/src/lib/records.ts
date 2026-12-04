import { href, type Locale } from "@/i18n/config";
import type { ResultRow } from "@/components/ResultsTable";
import { POSITION_ORDER } from "@/components/records";
import type { Result } from "./types";

/** A Player ID (SGFI-RJ-2026-000123) or a Certificate ID (CERT-2026-000123). */
export const RECORD_ID = /^(SGFI-[A-Z]{2}-\d{4}-\d{6}|CERT-\d{4}-\d{6})$/;

/** Player Record page for an ID, e.g. /en/verify/?id=SGFI-RJ-2026-000123 */
export const recordHref = (locale: Locale, id: string) => `${href(locale, "/verify")}?id=${encodeURIComponent(id)}`;

/** Published results as table rows: newest championship first, then game, event and position. */
export function resultRows(results: Result[], locale: Locale): ResultRow[] {
  const time = (r: Result) => (r.championship?.startDate ? Date.parse(r.championship.startDate) : 0);
  return [...results]
    .sort(
      (a, b) =>
        time(b) - time(a) ||
        (a.championship?.name ?? "").localeCompare(b.championship?.name ?? "") ||
        (a.game?.name ?? "").localeCompare(b.game?.name ?? "") ||
        a.event.localeCompare(b.event) ||
        POSITION_ORDER[a.position] - POSITION_ORDER[b.position],
    )
    .map((r) => ({
      id: r.id,
      championship: r.championship ? { id: r.championship.id, name: r.championship.name, href: href(locale, `/championships/${r.championship.slug}`) } : null,
      game: r.game?.name ?? null,
      event: r.event,
      position: r.position,
      athlete: r.athleteName,
      recordHref: r.playerId ? recordHref(locale, r.playerId) : null,
      school: r.school,
      state: r.state,
    }));
}
