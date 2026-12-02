import Link from "next/link";
import { href, type Dictionary, type Locale } from "@/i18n/config";
import { contact } from "@/lib/site";

export function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const links = [
    { path: "/about", label: t.nav.about },
    { path: "/leadership", label: t.nav.leadership },
    { path: "/state-associations", label: t.nav.associations },
    { path: "/championships/spl", label: t.nav.spl },
    { path: "/reviews", label: t.nav.reviews },
    { path: "/verify", label: t.nav.verify },
    { path: "/register", label: t.nav.register },
  ];

  return (
    <footer className="bg-navy-950 text-white/80">
      <div className="h-1 bg-gradient-to-r from-royal-600 via-gold-500 to-royal-600" aria-hidden />
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-bold text-white">{t.orgShort}</p>
          <p className="mt-1 text-sm text-white/60">{t.orgName}</p>
          <p className="mt-4 max-w-sm text-[15px]">{t.footer.blurb}</p>
        </div>
        <div>
          <h2 className="eyebrow !text-gold-300">{t.footer.explore}</h2>
          <ul className="mt-4 grid gap-2 text-[15px]">
            {links.map((l) => (
              <li key={l.path}>
                <Link className="hover:text-white" href={href(locale, l.path)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow !text-gold-300">{t.footer.reach}</h2>
          <dl className="mt-4 grid gap-3 text-[15px]">
            <div>
              <dt className="text-white/50 text-sm">{t.footer.call}</dt>
              <dd><a className="hover:text-white" href={contact.phoneHref}>{contact.phone}</a></dd>
            </div>
            <div>
              <dt className="text-white/50 text-sm">{t.footer.whatsapp}</dt>
              <dd><a className="hover:text-white" href={contact.whatsappHref}>{contact.whatsapp}</a></dd>
            </div>
            <div>
              <dt className="text-white/50 text-sm">{t.footer.email}</dt>
              <dd><a className="break-all hover:text-white" href={`mailto:${contact.email}`}>{contact.email}</a></dd>
            </div>
            <div>
              <dd><a className="hover:text-white" href={contact.facebook} rel="noopener" target="_blank">Facebook</a></dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-site py-5 text-sm text-white/50">
          © {new Date().getFullYear()} {t.orgName}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
