"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Languages, Menu, X } from "lucide-react";
import { href, type Dictionary, type Locale } from "@/i18n/config";
import { media } from "@/lib/site";

type Item = { path: string; label: string };

export function Header({ locale, t }: { locale: Locale; t: Dictionary }) {
  const pathname = usePathname() || `/${locale}/`;
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreButton = useRef<HTMLButtonElement>(null);
  const morePanel = useRef<HTMLDivElement>(null);
  const n = t.nav;

  // Close menus on navigation (state adjusted during render, not in an effect).
  const [shownPath, setShownPath] = useState(pathname);
  if (pathname !== shownPath) {
    setShownPath(pathname);
    setOpen(false);
    setMore(false);
  }

  // "More" closes on Escape (focus back to its button) and on a click outside.
  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMore(false);
        moreButton.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!morePanel.current?.contains(target) && !moreButton.current?.contains(target)) setMore(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [more]);

  const primary: Item[] = [
    { path: "/about", label: n.about },
    { path: "/championships", label: n.championships },
    { path: "/games", label: n.games },
    { path: "/news", label: n.news },
    { path: "/contact", label: n.contact },
  ];
  const groups: { title: string; items: Item[] }[] = [
    {
      title: n.groups.federation,
      items: [
        { path: "/leadership", label: n.leadership },
        { path: "/vision-mission", label: n.visionMission },
        { path: "/state-associations", label: n.associations },
        { path: "/district-associations", label: n.districts },
        { path: "/coaches-officials", label: n.coaches },
      ],
    },
    {
      title: n.groups.competitions,
      items: [
        { path: "/championships/spl", label: n.spl },
        { path: "/results", label: n.results },
        { path: "/rankings", label: n.rankings },
        { path: "/players", label: n.players },
        { path: "/verify", label: n.verify },
      ],
    },
    {
      title: n.groups.media,
      items: [
        { path: "/gallery", label: n.gallery },
        { path: "/videos", label: n.videos },
        { path: "/downloads", label: n.downloads },
        { path: "/reviews", label: n.reviews },
      ],
    },
  ];

  const other: Locale = locale === "en" ? "hi" : "en";
  const switchHref = pathname.replace(/^\/(en|hi)(?=\/|$)/, `/${other}`) || `/${other}/`;
  const isActive = (path: string) => pathname.startsWith(href(locale, path));
  const moreActive = groups.some((g) => g.items.some((i) => isActive(i.path)));

  return (
    <header className="sticky top-0 z-40 bg-navy-950/95 text-white backdrop-blur supports-[backdrop-filter]:bg-navy-950/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-gold-500 focus:px-3 focus:py-2 focus:text-navy-950">
        {t.skip}
      </a>
      <div className="container-site flex h-16 items-center gap-4 lg:h-[72px]">
        <Link href={href(locale)} className="flex shrink-0 items-center gap-3" aria-label={`${t.orgShort} — ${n.home}`}>
          <Image src={media.logo} alt="" width={40} height={40} preload className="size-10 rounded-full bg-white object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-wide">{t.orgShort}</span>
            <span className="hidden text-[11px] text-white/70 sm:block xl:block lg:hidden">{t.orgName}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="relative ml-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {primary.map((item) => (
              <li key={item.path}>
                <Link
                  href={href(locale, item.path)}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold text-white/80 transition-colors hover:text-white aria-[current=page]:text-gold-300"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                ref={moreButton}
                type="button"
                aria-expanded={more}
                aria-controls="more-menu"
                onClick={() => setMore((v) => !v)}
                className={`inline-flex min-h-11 items-center gap-1 rounded-md px-3 text-[15px] font-semibold transition-colors hover:text-white ${moreActive ? "text-gold-300" : "text-white/80"}`}
              >
                {n.more}
                <ChevronDown size={16} aria-hidden className={`transition-transform ${more ? "rotate-180" : ""}`} />
              </button>
            </li>
          </ul>
          <div
            ref={morePanel}
            id="more-menu"
            hidden={!more}
            className="absolute right-0 top-full mt-2 w-[640px] rounded-[14px] border border-line bg-white p-6 text-ink shadow-[var(--shadow-card)]"
          >
            <div className="grid grid-cols-3 gap-6">
              {groups.map((g) => (
                <div key={g.title}>
                  <p className="eyebrow">{g.title}</p>
                  <ul className="mt-2 grid">
                    {g.items.map((item) => (
                      <li key={item.path}>
                        <Link
                          href={href(locale, item.path)}
                          aria-current={isActive(item.path) ? "page" : undefined}
                          className="flex min-h-11 items-center rounded-md px-2 -mx-2 font-semibold text-navy-900 hover:bg-royal-50 hover:text-royal-700 aria-[current=page]:text-royal-700"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a href={switchHref} hrefLang={other} lang={other} aria-label={t.switchLabel} className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white">
            <Languages size={16} aria-hidden />
            {t.switchTo}
          </a>
          <Link href={href(locale, "/register")} className="btn btn-gold hidden !min-h-11 !px-4 !text-[15px] sm:inline-flex">
            {n.register}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? n.close : n.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 lg:hidden">
        <div className="container-site py-3">
          <ul className="grid">
            {[{ path: "/", label: n.home }, ...primary].map((item) => (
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
          </ul>
          {groups.map((g) => (
            <div key={g.title} className="mt-3 border-t border-white/10 pt-3">
              <p className="eyebrow !text-gold-300">{g.title}</p>
              <ul className="mt-1 grid grid-cols-2 gap-x-4">
                {g.items.map((item) => (
                  <li key={item.path}>
                    <Link
                      href={href(locale, item.path)}
                      aria-current={isActive(item.path) ? "page" : undefined}
                      className="flex min-h-12 items-center text-[16px] font-semibold text-white/85 aria-[current=page]:text-gold-300"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="pb-2 pt-4">
            <Link href={href(locale, "/register")} className="btn btn-gold w-full">{n.register}</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
