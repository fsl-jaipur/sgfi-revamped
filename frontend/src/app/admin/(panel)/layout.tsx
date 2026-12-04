"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { MetaProvider, useMeta } from "../_lib/meta";
import { api } from "../_lib/api";

const GROUPS = ["Athletes", "Content", "Federation", "Media", "Admin"];

function Shell({ children }: { children: React.ReactNode }) {
  const { user, collections, globals } = useMeta();
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const active = (href: string) => pathname === href || pathname.startsWith(href);

  const nav = (
    <nav aria-label="CMS" className="grid gap-5 p-4">
      <Link href="/admin/" className={`rounded-md px-3 py-2 font-semibold ${pathname === "/admin/" || pathname === "/admin" ? "bg-white/10 text-white" : "text-white/80 hover:text-white"}`}>Dashboard</Link>
      {GROUPS.map((g) => {
        const items = [
          ...globals.filter((x) => x.group === g).map((x) => ({ href: `/admin/globals/${x.slug}/`, label: x.label })),
          ...collections.filter((x) => x.group === g).map((x) => ({ href: `/admin/${x.slug}/`, label: x.label })),
        ];
        if (!items.length) return null;
        return (
          <div key={g}>
            <p className="eyebrow !text-gold-300 px-3">{g}</p>
            <ul className="mt-1 grid">
              {items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} onClick={() => setOpen(false)} aria-current={active(i.href) ? "page" : undefined} className="flex min-h-11 items-center rounded-md px-3 text-[15px] text-white/80 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_minmax(0,1fr)]">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-gold-500 focus:px-3 focus:py-2 focus:text-navy-950">Skip to content</a>
      <aside className="bg-navy-950 text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin/" className="font-display text-xl font-bold">SGFI CMS</Link>
          <button type="button" className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white/10 lg:hidden" aria-expanded={open} aria-controls="cms-nav" aria-label={open ? "Close menu" : "Menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
        <div id="cms-nav" className={`${open ? "block" : "hidden"} lg:block`}>{nav}</div>
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-end gap-3 border-b border-line bg-white px-5 py-3">
          <a href="/en/" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-royal-700">View site <ExternalLink size={15} aria-hidden /></a>
          <Link href="/admin/account/" className="inline-flex min-h-11 items-center text-[15px] text-ink-soft hover:text-navy-900">
            {user.name} · <span className="ml-1 rounded-full bg-royal-50 px-2 text-sm font-semibold capitalize text-royal-700">{user.role}</span>
          </Link>
          <button
            type="button"
            className="btn btn-outline !min-h-11"
            onClick={async () => {
              await api("/auth/logout", { method: "POST" });
              // A full page load, so nothing from the signed-in session stays in memory.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              location.href = "/admin/login/";
            }}
          >
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </header>
        <main id="admin-main" className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <MetaProvider>
      <Shell>{children}</Shell>
    </MetaProvider>
  );
}
