"use client";

import { useId, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/i18n/config";
import { MedalTable } from "@/components/records";
import { recordHref } from "@/lib/records";
import type { AthleteRow, RankingFilters, Rankings } from "@/lib/types";

type Filter = { game: string; ageGroup: string; gender: string; level: string };
const NONE: Filter = { game: "", ageGroup: "", gender: "", level: "" };
// Same look as EmptyState in content.tsx, which is a server-side module.
const Empty = ({ children }: { children: React.ReactNode }) => <p className="card p-8 text-center text-muted">{children}</p>;

/**
 * Medal tables by state, school and athlete. The page renders the overall
 * tables; changing a filter asks the backend again through the site's
 * /backend proxy (GET /api/public/rankings?game=&ageGroup=&gender=&level=).
 */
export function RankingsBoard({ initial, t, locale }: { initial: Rankings; t: Dictionary; locale: Locale }) {
  const r = t.rankings;
  const id = useId();
  const [filter, setFilter] = useState<Filter>(NONE);
  const [data, setData] = useState<Rankings>(initial);
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const request = useRef(0);
  const options: RankingFilters = initial.filters;

  async function change(next: Filter) {
    setFilter(next);
    const n = ++request.current;
    setState("loading");
    const qs = new URLSearchParams({ locale, ...Object.fromEntries(Object.entries(next).filter(([, v]) => v)) });
    try {
      const res = await fetch(`/backend/api/public/rankings?${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as Rankings;
      if (n === request.current) {
        setData(json);
        setState("idle");
      }
    } catch {
      if (n === request.current) setState("failed");
    }
  }

  type Select = { key: keyof Filter; label: string; values: { value: string; label: string }[] };
  const all: Select[] = [
    { key: "game", label: r.sport, values: options.games.map((g) => ({ value: g.slug, label: g.name ?? g.slug })) },
    { key: "ageGroup", label: r.ageGroup, values: options.ageGroups.map((a) => ({ value: a, label: a })) },
    { key: "gender", label: r.gender, values: options.genders.map((g) => ({ value: g, label: r.genders[g] })) },
    { key: "level", label: r.level, values: options.levels.map((l) => ({ value: l, label: t.championships.levels[l] })) },
  ];
  // A filter with a single value would change nothing.
  const selects = all.filter((s) => s.values.length > 1);

  const tables: { title: string; rows: Rankings["states"] | AthleteRow[]; link?: (row: AthleteRow) => string | null }[] = [
    { title: r.states, rows: data.states },
    { title: r.schools, rows: data.schools },
    { title: r.athletes, rows: data.athletes, link: (row) => (row.playerId ? recordHref(locale, row.playerId) : null) },
  ];
  const empty = !data.states.length && !data.schools.length && !data.athletes.length;

  return (
    <div className="grid grid-cols-1 gap-10">
      {selects.length > 0 && (
        <fieldset className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="sr-only">{r.filters}</legend>
          {selects.map((s) => (
            <div key={s.key}>
              <label htmlFor={`${id}-${s.key}`} className="field-label">{s.label}</label>
              <select id={`${id}-${s.key}`} className="field-input" value={filter[s.key]} onChange={(e) => change({ ...filter, [s.key]: e.target.value })}>
                <option value="">{r.all}</option>
                {s.values.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
              </select>
            </div>
          ))}
        </fieldset>
      )}
      <p className="text-ink-soft" aria-live="polite">
        {state === "loading" ? r.loading : state === "failed" ? <span className="text-danger">{r.failed}</span> : r.note}
      </p>
      {empty ? (
        <Empty>{r.noMatch}</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2" aria-busy={state === "loading"}>
          {tables.map((table) => (
            <section key={table.title} className={table.rows === data.athletes ? "lg:col-span-2" : undefined}>
              <h2 className="mb-4 text-2xl font-bold text-navy-900">{table.title}</h2>
              {table.rows.length ? (
                <MedalTable rows={table.rows as AthleteRow[]} labels={r.cols} caption={table.title} link={table.link} />
              ) : (
                <Empty>{r.noMatch}</Empty>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
