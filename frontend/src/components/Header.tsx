"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Languages } from "lucide-react";
import { href, type Dictionary, type Locale } from "@/i18n/config";
import { media } from "@/lib/site";

export function Header({ locale, t }: { locale: Locale; t: Dictionary }) {
  const pathname = usePathname() || `/${locale}/`;
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const items = [
    { path: "/about", label: t.nav.about },
    { path: "/leadership", label: t.nav.leadership },
    { path: "/state-associations", label: t.nav.associations },
    { path: "/championships/spl", label: t.nav.spl },
    { path: "/reviews", label: t.nav.reviews },
    { path: "/verify", label: t.nav.verify },
  ];

  const other: Locale = locale === "en" ? "hi" : "en";
  const switchHref = pathname.replace(/^\/(en|hi)(?=\/|$)/, `/${other}`) || `/${other}/`;
  const isActive = (path: string) => pathname.startsWith(href(locale, path));

  return (
    <header className="sticky top-0 z-40 bg-navy-950/95 text-white backdrop-blur supports-[backdrop-filter]:bg-navy-950/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-gold-500 focus:px-3 focus:py-2 focus:text-navy-950">
        {t.skip}
      </a>
      <div className="container-site flex h-16 items-center gap-6 lg:h-[72px]">
        <Link href={href(locale)} className="flex shrink-0 items-center gap-3" aria-label={`${t.orgShort} — ${t.nav.home}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.logo} alt="" width={40} height={40} className="size-10 rounded-full bg-white object-contain p-0.5" />
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-wide">{t.orgShort}</span>
            <span className="hidden text-[11px] text-white/70 sm:block">{t.orgName}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.path}>
                <Link
                  href={href(locale, item.path)}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className="rounded-md px-3 py-2 text-[15px] font-semibold text-white/80 transition-colors hover:text-white aria-[current=page]:text-gold-300"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a href={switchHref} hrefLang={other} lang={other} aria-label={t.switchLabel} className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white">
            <Languages size={16} aria-hidden />
            {t.switchTo}
          </a>
          <Link href={href(locale, "/register")} className="btn btn-gold hidden !min-h-10 !px-4 !text-[15px] sm:inline-flex">
            {t.nav.register}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="border-t border-white/10 lg:hidden">
        <ul className="container-site flex flex-col py-3">
          {[{ path: "/", label: t.nav.home }, ...items].map((item) => (
            <li key={item.path}>
              <Link
                href={href(locale, item.path)}
                aria-current={(item.path === "/" ? pathname === href(locale) : isActive(item.path)) ? "page" : undefined}
                className="flex min-h-12 items-center text-[17px] font-semibold text-white/85 aria-[current=page]:text-gold-300"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-3 pb-2">
            <Link href={href(locale, "/register")} className="btn btn-gold w-full">
              {t.nav.register}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
