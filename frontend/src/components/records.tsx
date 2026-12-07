import Link from "next/link";
import { Medal } from "lucide-react";
import type { MedalRow, Position } from "@/lib/types";

// Shared pieces for results, rankings and player records.

const TONE: Record<Position, string> = {
  gold: "bg-gold-100 text-gold-600",
  silver: "bg-royal-50 text-navy-800",
  bronze: "bg-paper text-ink-soft ring-1 ring-line",
  participant: "text-muted",
};

/** Order used everywhere results are listed. */
export const POSITION_ORDER: Record<Position, number> = { gold: 0, silver: 1, bronze: 2, participant: 3 };

export function MedalBadge({ position, label }: { position: Position; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold ${TONE[position]}`}>
      {position !== "participant" && <Medal size={14} aria-hidden />}
      {label}
    </span>
  );
}

type MedalLabels = { rank: string; name: string; gold: string; silver: string; bronze: string; total: string };

/** A medal table (states, schools or athletes), already ordered by the backend. `link` turns a name into a link. */
export function MedalTable<R extends MedalRow>({ rows, labels, caption, link }: { rows: R[]; labels: MedalLabels; caption: string; link?: (row: R) => string | null }) {
  return (
    <div className="card table-wrap">
      <table className="data-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-12">{labels.rank}</th>
            <th scope="col">{labels.name}</th>
            <th scope="col" className="text-right">{labels.gold}</th>
            <th scope="col" className="text-right">{labels.silver}</th>
            <th scope="col" className="text-right">{labels.bronze}</th>
            <th scope="col" className="text-right">{labels.total}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const to = link?.(r);
            return (
            <tr key={`${r.name}-${i}`}>
              <td className="tabular-nums text-muted">{i + 1}</td>
              <th scope="row" className="whitespace-normal text-left font-semibold text-navy-900">
                {to ? <Link href={to} className="text-royal-700 hover:underline">{r.name}</Link> : r.name}
              </th>
              <td className="text-right tabular-nums">{r.gold}</td>
              <td className="text-right tabular-nums">{r.silver}</td>
              <td className="text-right tabular-nums">{r.bronze}</td>
              <td className="text-right font-bold tabular-nums text-navy-900">{r.total}</td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
