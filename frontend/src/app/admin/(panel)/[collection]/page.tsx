"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../../_lib/api";
import { useMeta } from "../../_lib/meta";

type Row = { id: string; title: string; status: string | null; thumb: string | null; columns: Record<string, string> };
type ListResponse = { docs: Row[]; total: number; page: number; pages: number };

export default function ListPage() {
  const { collection } = useParams<{ collection: string }>();
  const { collections } = useMeta();
  const def = collections.find((c) => c.slug === collection);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!def) return;
    const t = setTimeout(() => {
      api<ListResponse>(`/admin/${def.slug}?page=${page}&limit=25&q=${encodeURIComponent(q)}`).then(setData, (e: Error) => setError(e.message));
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [def, q, page]);

  if (!def) return <p>Not found, or you don&apos;t have access.</p>;
  const label = (c: string) => def.fields.find((f) => f.name === c)?.label ?? (c === "updatedAt" ? "Updated" : c === "createdAt" ? "When" : c);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{def.group}</p>
          <h1 className="display mt-1 text-[40px] text-navy-900">{def.label}</h1>
        </div>
        {!def.readOnly && !def.noCreate && (
          <Link href={`/admin/${def.slug}/new/`} className="btn btn-primary">
            <Plus size={18} aria-hidden /> {def.upload ? "Upload" : `New ${def.singular.toLowerCase()}`}
          </Link>
        )}
      </div>
      <div className="relative mt-6 max-w-md">
        <label htmlFor="q" className="sr-only">Search {def.label}</label>
        <Search size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input id="q" type="search" placeholder="Search" className="field-input !pl-10" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      {error && <p className="mt-6 text-danger">{error}</p>}
      {data && (
        <>
          <p className="mt-4 text-sm text-muted" aria-live="polite">{data.total} item{data.total === 1 ? "" : "s"}</p>
          <div className="card table-wrap mt-2">
            <table className="data-table">
              <thead>
                <tr>
                  {def.upload === "image" && <th scope="col"><span className="sr-only">Preview</span></th>}
                  {def.listColumns.map((c) => <th key={c} scope="col">{label(c)}</th>)}
                </tr>
              </thead>
              <tbody>
                {data.docs.map((r) => (
                  <tr key={r.id}>
                    {def.upload === "image" && (
                      <td className="w-20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {r.thumb && <img src={r.thumb} alt="" className="h-12 w-16 rounded object-cover" loading="lazy" />}
                      </td>
                    )}
                    {def.listColumns.map((c, i) => (
                      <td key={c} className={i === 0 ? "font-semibold" : undefined}>
                        {i === 0 && !def.readOnly ? (
                          <Link href={`/admin/${def.slug}/${r.id}/`} className="text-royal-700 hover:underline">{r.columns[c] || r.title || "(untitled)"}</Link>
                        ) : c === "status" && r.status ? (
                          <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${r.status === "published" ? "bg-success-soft text-success" : "bg-gold-100 text-gold-600"}`}>{r.columns[c]}</span>
                        ) : (
                          r.columns[c]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {data.docs.length === 0 && (
                  <tr><td colSpan={def.listColumns.length + 1} className="text-center text-muted">Nothing here yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <nav aria-label="Pages" className="mt-4 flex items-center gap-3">
              <button type="button" className="btn btn-outline !min-h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="text-muted">Page {data.page} of {data.pages}</span>
              <button type="button" className="btn btn-outline !min-h-11" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
