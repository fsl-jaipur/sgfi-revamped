"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { MedalBadge } from "@/components/records";
import type { Position } from "@/lib/types";

export type ResultRow = {
  id: string;
  championship: { id: string; name: string; href: string } | null;
  game: string | null;
  event: string;
  position: Position;
  athlete: string;
  /** Link to the athlete's Player Record, when the result carries a Player ID. */
  recordHref: string | null;
  school: string | null;
  state: string | null;
};

type Labels = {
  filter: string;
  all: string;
  count: string;
  positions: Record<Position, string>;
  cols: { event: string; position: string; athlete: string; school: string; state: string };
};

/**
 * Results grouped by championship, with a championship filter when there is
 * more than one. Rows arrive sorted (championship, game, event, position).
 */
export function ResultsTable({ rows, labels }: { rows: ResultRow[]; labels: Labels }) {
  const [champ, setChamp] = useState("");
  const filterId = useId();
  const championships = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of rows) if (r.championship) seen.set(r.championship.id, r.championship.name);
    return [...seen];
  }, [rows]);
  const shown = champ ? rows.filter((r) => r.championship?.id === champ) : rows;
  const groups = useMemo(() => {
    const out: { key: string; championship: ResultRow["championship"]; rows: ResultRow[] }[] = [];
    for (const r of shown) {
      const key = r.championship?.id ?? "";
      const last = out[out.length - 1];
      if (last && last.key === key) last.rows.push(r);
      else out.push({ key, championship: r.championship, rows: [r] });
    }
    return out;
  }, [shown]);

  return (
    <div className="grid grid-cols-1 gap-10">
      {championships.length > 1 && (
        <div className="max-w-sm">
          <label htmlFor={filterId} className="field-label">{labels.filter}</label>
          <select id={filterId} className="field-input" value={champ} onChange={(e) => setChamp(e.target.value)}>
            <option value="">{labels.all}</option>
            {championships.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <p className="mt-2 text-sm text-muted" aria-live="polite">{labels.count.replace("{n}", String(shown.length))}</p>
        </div>
      )}
      {groups.map((g) => (
        <section key={g.key} aria-labelledby={`results-${g.key}`}>
          {g.championship && (
            <h2 id={`results-${g.key}`} className="mb-4 text-2xl font-bold text-navy-900">
              <Link href={g.championship.href} className="hover:text-royal-700 hover:underline">{g.championship.name}</Link>
            </h2>
          )}
          <div className="card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">{labels.cols.event}</th>
                  <th scope="col">{labels.cols.position}</th>
                  <th scope="col">{labels.cols.athlete}</th>
                  <th scope="col">{labels.cols.school}</th>
                  <th scope="col">{labels.cols.state}</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      {r.game && <span className="block text-sm text-muted">{r.game}</span>}
                      <span className="font-semibold text-navy-900">{r.event}</span>
                    </td>
                    <td><MedalBadge position={r.position} label={labels.positions[r.position]} /></td>
                    <td>
                      {r.recordHref ? <Link href={r.recordHref} className="font-semibold text-royal-700 hover:underline">{r.athlete}</Link> : r.athlete}
                    </td>
                    <td className="whitespace-normal">{r.school ?? "—"}</td>
                    <td>{r.state ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
