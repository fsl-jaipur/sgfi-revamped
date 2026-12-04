"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";

export type PlayerCard = { playerId: string; name: string; school: string | null; state: string | null; sport: string | null; href: string };

type Labels = { search: string; count: string; noMatch: string; view: string };

/** Listed players with a search over name, school, state and Player ID. */
export function PlayersList({ players, labels }: { players: PlayerCard[]; labels: Labels }) {
  const [q, setQ] = useState("");
  const searchId = useId();
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return players;
    return players.filter((p) => [p.name, p.school, p.state, p.playerId, p.sport].some((v) => v?.toLowerCase().includes(needle)));
  }, [players, q]);

  return (
    <>
      <div className="mb-6 max-w-md">
        <label htmlFor={searchId} className="field-label">{labels.search}</label>
        <div className="relative">
          <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id={searchId} type="search" value={q} onChange={(e) => setQ(e.target.value)} className="field-input !pl-10" autoComplete="off" />
        </div>
        <p className="mt-2 text-sm text-muted" aria-live="polite">{labels.count.replace("{n}", String(shown.length))}</p>
      </div>
      {shown.length === 0 ? (
        <p className="card p-8 text-center text-muted">{labels.noMatch}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.playerId} className="card flex flex-col p-5">
              <h2 className="text-lg font-bold text-navy-900">{p.name}</h2>
              <p className="font-mono text-sm text-muted">{p.playerId}</p>
              <p className="mt-3 text-[15px] text-ink-soft">{[p.sport, p.school, p.state].filter(Boolean).join(" · ")}</p>
              <Link href={p.href} className="mt-4 font-semibold text-royal-700 hover:underline">{labels.view}</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
