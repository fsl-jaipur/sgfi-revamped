import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getSettings } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, Maybe } from "@/components/content";
import { ContactForm } from "@/components/ContactForm";
import { LazyMap } from "@/components/LazyMap";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/contact", t.contact.metaTitle, t.contact.metaDescription);
}

const digits = (s: string) => s.replace(/[^\d+]/g, "");

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const c = t.contact;
  const s = await getSettings(locale);
  const rows = [
    { icon: Phone, label: t.footer.call, value: s.phone, href: `tel:${digits(s.phone)}` },
    { icon: MessageCircle, label: t.footer.whatsapp, value: s.whatsapp, href: `https://wa.me/${digits(s.whatsapp).replace(/^\+/, "")}` },
    { icon: Mail, label: t.footer.email, value: s.email, href: `mailto:${s.email}` },
  ];

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        intro={c.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.contact }]} />}
      />
      <section className="py-14 md:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="card p-6 md:p-8">
            <h2 className="mb-6 text-2xl font-bold text-navy-900">{c.form}</h2>
            <ContactForm c={c} />
          </div>
          <aside className="grid content-start gap-6">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-navy-900">{c.details}</h2>
              <ul className="mt-4 grid gap-2">
                {rows.map((r) => (
                  <li key={r.label}>
                    <a href={r.href} className="flex min-h-12 items-center gap-3 rounded-[10px] px-2 hover:bg-paper" {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      <r.icon size={20} aria-hidden className="shrink-0 text-royal-600" />
                      <span>
                        <span className="block text-sm text-muted">{r.label}</span>
                        <span className="font-semibold text-navy-900">{r.value}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {s.address && (
                <div className="mt-4 flex gap-3 border-t border-line px-2 pt-4">
                  <MapPin size={20} aria-hidden className="mt-1 shrink-0 text-royal-600" />
                  <p>
                    <span className="block text-sm text-muted">{c.address}</span>
                    <Maybe text={s.address} className="whitespace-pre-line" />
                  </p>
                </div>
              )}
            </div>
            {s.mapQuery && (
              <div>
                <h2 className="sr-only">{c.mapTitle}</h2>
                <LazyMap query={s.mapQuery} title={c.mapTitle} loadLabel={c.mapLoad} note={c.mapNote} />
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
