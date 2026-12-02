"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { Dictionary } from "@/i18n/config";
import { sampleRecord } from "@/lib/site";

const ID_PATTERN = /^(SGFI-[A-Z]{2}-\d{4}-\d{6}|CERT-\d{4}-\d{6})$/;

/**
 * Search by Player ID or Certificate ID only (Blueprint §3, §12). Phase 0
 * resolves one sample record; Phase 2 replaces this with the verification API.
 */
export function VerifySearch({ t }: { t: Dictionary }) {
  const v = t.verify;
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "notFound" | "found">("idle");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = value.trim().toUpperCase();
    if (!ID_PATTERN.test(id)) return setState("invalid");
    const hit = id === sampleRecord.playerId || (sampleRecord.certificateIds as readonly string[]).includes(id);
    setState(hit ? "found" : "notFound");
  }

  const rec = sampleRecord;
  const medalTone: Record<string, string> = {
    Gold: "bg-gold-100 text-gold-600",
    Silver: "bg-slate-100 text-slate-600",
    Bronze: "bg-orange-50 text-orange-800",
    Participated: "bg-paper text-muted",
  };

  return (
    <div className="grid gap-8">
      <form onSubmit={onSubmit} noValidate className="card p-6 md:p-8">
        <label className="field-label" htmlFor="record-id">{v.label}</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="record-id"
            className="field-input font-mono uppercase placeholder:normal-case"
            placeholder={v.placeholder}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (state === "invalid") setState("idle");
            }}
            aria-invalid={state === "invalid" || undefined}
            aria-describedby="record-help"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn btn-primary shrink-0">
            <Search size={18} aria-hidden /> {v.search}
          </button>
        </div>
        <p id="record-help" className={state === "invalid" ? "field-error" : "field-hint"}>
          {state === "invalid" ? v.invalid : v.sampleNote}
        </p>
      </form>

      <div aria-live="polite">
        {state === "notFound" && <p className="card p-6 text-ink-soft">{v.notFound}</p>}
        {state === "found" && (
          <article className="card overflow-hidden">
            <header className="flex flex-wrap items-center gap-4 border-b border-line bg-navy-900 p-6 text-white">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-royal-600 text-xl font-bold">{rec.initials}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-bold">{rec.name}</h2>
                <p className="font-mono text-sm text-white/75">{v.playerId}: {rec.playerId}</p>
              </div>
              <span className="rounded-full bg-gold-500 px-3 py-1 text-sm font-bold text-navy-950">{v.sampleTag}</span>
            </header>
            <dl className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
              {[
                [v.school, rec.school],
                [v.stateUnit, rec.stateUnit],
                [v.events, String(rec.events)],
                [v.medals, `${rec.medals.gold + rec.medals.silver + rec.medals.bronze} (${rec.medals.gold} · ${rec.medals.silver} · ${rec.medals.bronze})`],
              ].map(([k, val]) => (
                <div key={k} className="bg-white p-5">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold text-navy-900">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="p-6">
              <h3 className="text-lg font-bold text-navy-900">{v.history}</h3>
              <div className="table-wrap mt-4 rounded-[10px] border border-line">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">{v.cols.season}</th>
                      <th scope="col">{v.cols.event}</th>
                      <th scope="col">{v.cols.result}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rec.history.map((h) => (
                      <tr key={h.season + h.event}>
                        <td className="tabular-nums">{h.season}</td>
                        <td>{h.event}</td>
                        <td>
                          <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${medalTone[h.result]}`}>{v.results[h.result]}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
