"use client";

import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";

export type AssociationRow = { id: string; state: string; unit: string; no: string; region: string; regionLabel: string; head: string };

type Labels = {
  search: string;
  region: string;
  allRegions: string;
  count: string;
  empty: string;
  cols: { state: string; unit: string; affiliation: string; region: string; head: string };
};

/** State associations: free-text search plus a region filter, all client-side. */
export function AssociationsTable({ rows, regions, labels }: { rows: AssociationRow[]; regions: { value: string; label: string }[]; labels: Labels }) {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const searchId = useId();
  const regionId = useId();

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!region || r.region === region) &&
        (!needle || [r.state, r.unit, r.no, r.head].some((v) => v.toLowerCase().includes(needle))),
    );
  }, [rows, q, region]);

  return (
    <>
      <div className="mb-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <label htmlFor={searchId} className="field-label">{labels.search}</label>
          <div className="relative">
            <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input id={searchId} type="search" value={q} onChange={(e) => setQ(e.target.value)} className="field-input !pl-10" autoComplete="off" />
          </div>
        </div>
        <div>
          <label htmlFor={regionId} className="field-label">{labels.region}</label>
          <select id={regionId} value={region} onChange={(e) => setRegion(e.target.value)} className="field-input">
            <option value="">{labels.allRegions}</option>
            {regions.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">{labels.count.replace("{n}", String(shown.length))}</p>
      {shown.length === 0 ? (
        <p className="card p-8 text-center text-muted">{labels.empty}</p>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{labels.cols.state}</th>
                <th scope="col">{labels.cols.unit}</th>
                <th scope="col">{labels.cols.affiliation}</th>
                <th scope="col">{labels.cols.region}</th>
                <th scope="col">{labels.cols.head}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="!bg-transparent !text-[15px] !font-semibold !normal-case !tracking-normal !text-navy-900">{r.state}</th>
                  <td>{r.unit}</td>
                  <td className="font-mono text-[14px]">{r.no}</td>
                  <td>{r.regionLabel}</td>
                  <td>{r.head}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
