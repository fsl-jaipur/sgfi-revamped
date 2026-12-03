import Link from "next/link";
import { href, type Dictionary, type Locale } from "@/i18n/config";
import type { SiteSetting } from "@/lib/cms";

const tel = (s: string) => `tel:${s.replace(/[^\d+]/g, "")}`;
const wa = (s: string) => `https://wa.me/${s.replace(/\D/g, "")}`;

export function Footer({ locale, t, settings }: { locale: Locale; t: Dictionary; settings: SiteSetting }) {
  const n = t.nav;
  const columns = [
    {
      title: n.groups.federation,
      links: [
        { path: "/about", label: n.about },
        { path: "/vision-mission", label: n.visionMission },
        { path: "/leadership", label: n.leadership },
        { path: "/state-associations", label: n.associations },
        { path: "/district-associations", label: n.districts },
        { path: "/coaches-officials", label: n.coaches },
      ],
    },
    {
      title: n.groups.competitions,
      links: [
        { path: "/championships", label: n.championships },
        { path: "/games", label: n.games },
        { path: "/results", label: n.results },
        { path: "/rankings", label: n.rankings },
        { path: "/verify", label: n.verify },
        { path: "/register", label: n.register },
      ],
    },
    {
      title: n.groups.media,
      links: [
        { path: "/news", label: n.news },
        { path: "/gallery", label: n.gallery },
        { path: "/videos", label: n.videos },
        { path: "/downloads", label: n.downloads },
        { path: "/reviews", label: n.reviews },
        { path: "/contact", label: n.contact },
      ],
    },
  ];
  const social = [
    { url: settings.facebook, label: "Facebook" },
    { url: settings.instagram, label: "Instagram" },
    { url: settings.youtube, label: "YouTube" },
  ].filter((s): s is { url: string; label: string } => Boolean(s.url));

  return (
    <footer className="bg-navy-950 text-white/80">
      <div className="h-1 bg-gradient-to-r from-royal-600 via-gold-500 to-royal-600" aria-hidden />
      <div className="container-site grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-bold text-white">{t.orgShort}</p>
          <p className="mt-1 text-sm text-white/60">{t.orgName}</p>
          <p className="mt-4 max-w-sm text-[15px]">{t.footer.blurb}</p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="eyebrow !text-gold-300">{c.title}</h2>
            <ul className="mt-3 grid text-[15px]">
              {c.links.map((l) => (
                <li key={l.path}>
                  <Link className="inline-flex min-h-11 items-center hover:text-white lg:min-h-9" href={href(locale, l.path)}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="eyebrow !text-gold-300">{t.footer.reach}</h2>
          <dl className="mt-4 grid gap-3 text-[15px]">
            <div>
              <dt className="text-sm text-white/60">{t.footer.call}</dt>
              <dd><a className="hover:text-white" href={tel(settings.phone)}>{settings.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">{t.footer.whatsapp}</dt>
              <dd><a className="hover:text-white" href={wa(settings.whatsapp)} target="_blank" rel="noopener noreferrer">{settings.whatsapp}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">{t.footer.email}</dt>
              <dd><a className="break-all hover:text-white" href={`mailto:${settings.email}`}>{settings.email}</a></dd>
            </div>
          </dl>
          {social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4 text-[15px]">
              {social.map((s) => (
                <li key={s.label}>
                  <a className="inline-flex min-h-11 items-center hover:text-white" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-5 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t.orgName}. {t.footer.rights}</p>
          <nav aria-label={t.footer.policies}>
            <ul className="flex gap-5">
              <li><Link className="inline-flex min-h-11 items-center hover:text-white" href={href(locale, "/privacy")}>{t.footer.privacy}</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-white" href={href(locale, "/terms")}>{t.footer.terms}</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-white" href={href(locale, "/photo-credits")}>{t.footer.credits}</Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
