"use client";

import { useMemo, useState } from "react";

export type Filterable = { key: string; tags: Record<string, string> };

type Group = { name: string; label: string; allLabel: string; options: { value: string; label: string }[] };

/**
 * Generic client-side filter: rows of toggle chips (one row per group) above a
 * list of server-rendered items. Each item carries tags; an item shows when it
 * matches every active group. Items are rendered by the server and passed in as
 * nodes, so this stays tiny and the page stays static.
 */
export function ChipFilter({
  items,
  groups,
  emptyLabel,
  className,
  pageSize,
  pager,
}: {
  items: { key: string; tags: Record<string, string>; node: React.ReactNode }[];
  groups: Group[];
  emptyLabel: string;
  className: string;
  pageSize?: number;
  pager?: { previous: string; next: string; page: string };
}) {
  const [active, setActive] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);

  const shown = useMemo(
    () => items.filter((it) => groups.every((g) => !active[g.name] || it.tags[g.name] === active[g.name])),
    [items, groups, active],
  );
  const pages = pageSize ? Math.max(1, Math.ceil(shown.length / pageSize)) : 1;
  const current = Math.min(page, pages);
  const visible = pageSize ? shown.slice((current - 1) * pageSize, current * pageSize) : shown;

  const choose = (group: string, value: string) => {
    setActive((a) => ({ ...a, [group]: value }));
    setPage(1);
  };

  return (
    <>
      {groups
        .filter((g) => g.options.length > 1)
        .map((g) => (
          <div key={g.name} role="group" aria-label={g.label} className="mb-4 flex flex-wrap gap-2">
            {[{ value: "", label: g.allLabel }, ...g.options].map((o) => (
              <button key={o.value || "all"} type="button" className="chip" aria-pressed={(active[g.name] ?? "") === o.value} onClick={() => choose(g.name, o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        ))}
      {visible.length === 0 ? (
        <p className="card mt-4 p-8 text-center text-muted">{emptyLabel}</p>
      ) : (
        <ul className={className}>
          {visible.map((it) => (
            <li key={it.key} className="flex">{it.node}</li>
          ))}
        </ul>
      )}
      {pager && pages > 1 && (
        <nav aria-label={pager.page.replace("{n}", String(current)).replace("{total}", String(pages))} className="mt-10 flex items-center justify-center gap-3">
          <button type="button" className="btn btn-outline" disabled={current === 1} onClick={() => { setPage(current - 1); window.scrollTo({ top: 0 }); }}>
            {pager.previous}
          </button>
          <span className="text-muted" aria-live="polite">{pager.page.replace("{n}", String(current)).replace("{total}", String(pages))}</span>
          <button type="button" className="btn btn-outline" disabled={current === pages} onClick={() => { setPage(current + 1); window.scrollTo({ top: 0 }); }}>
            {pager.next}
          </button>
        </nav>
      )}
    </>
  );
}
