"use client";

import Link from "next/link";
import { useMeta } from "../_lib/meta";

export default function Dashboard() {
  const { user, collections, globals } = useMeta();
  const quick = ["news", "gallery-albums", "downloads", "championships"].map((s) => collections.find((c) => c.slug === s)).filter(Boolean);
  return (
    <>
      <h1 className="display text-[40px] text-navy-900">Welcome, {user.name}</h1>
      <p className="mt-2 text-ink-soft">Changes you save here are live on the website within a few seconds.</p>
      <h2 className="mt-8 text-lg font-bold text-navy-900">Quick actions</h2>
      <ul className="mt-3 flex flex-wrap gap-3">
        {quick.map((c) => (
          <li key={c!.slug}><Link className="btn btn-primary" href={`/admin/${c!.slug}/new/`}>New {c!.singular.toLowerCase()}</Link></li>
        ))}
        <li><Link className="btn btn-outline" href="/admin/media/new/">Upload image</Link></li>
      </ul>
      <h2 className="mt-10 text-lg font-bold text-navy-900">Everything you can edit</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[...globals.map((g) => ({ href: `/admin/globals/${g.slug}/`, label: g.label, group: g.group })), ...collections.map((c) => ({ href: `/admin/${c.slug}/`, label: c.label, group: c.group }))].map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card flex min-h-16 items-center justify-between px-5 hover:border-royal-600">
              <span className="font-semibold text-navy-900">{i.label}</span>
              <span className="text-sm text-muted">{i.group}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
