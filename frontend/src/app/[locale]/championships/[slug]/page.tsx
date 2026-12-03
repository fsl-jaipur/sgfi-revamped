import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, FileDown, MapPin, Trophy } from "lucide-react";
import { getDictionary, href, locales, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import { absoluteUrl, asDoc, asFile, asMedia, getAlbums, getChampionship, mediaSrc, slugsOf, type Game } from "@/lib/cms";
import { formatRange } from "@/lib/format";
import { CtaBand, PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, Maybe, RichText } from "@/components/content";
import { StatusBadge } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// /championships/spl/ has its own page (fixtures and table); every other
// championship is rendered from the CMS here.
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = (await slugsOf("championships")).filter((s) => s !== "spl");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const c = await getChampionship(slug, locale);
  if (!c) return {};
  const t = getDictionary(locale);
  const cover = mediaSrc(asMedia(c.cover));
  return pageMeta(locale, `/championships/${slug}`, `${c.name} — SGFI`, c.summary || t.championships.metaDescription, { image: cover });
}

export default async function ChampionshipPage({ params }: Props) {
  const { locale, slug } = await params;
  const c = await getChampionship(slug, locale);
  if (!c) notFound();
  const t = getDictionary(locale);
  const ct = t.championships;
  const sport = asDoc<Game>(c.sport);
  const prospectus = asFile(c.prospectus);
  const albums = (await getAlbums(locale)).filter((a) => (typeof a.championship === "object" ? a.championship?.id : a.championship) === c.id);
  const dates = formatRange(c.startDate, c.endDate, locale);

  // schema.org SportsEvent (Blueprint §11)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: c.name,
    url: `${SITE_URL}${href(locale, `/championships/${slug}`)}`,
    description: c.summary ?? undefined,
    ...(c.startDate ? { startDate: c.startDate.slice(0, 10) } : {}),
    ...(c.endDate ? { endDate: c.endDate.slice(0, 10) } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    ...(c.venue ? { location: { "@type": "Place", name: c.venue, address: c.venue } } : {}),
    ...(sport ? { sport: sport.name } : {}),
    organizer: { "@type": "SportsOrganization", name: "Student Games Federation of India", url: SITE_URL },
    ...(asMedia(c.cover) ? { image: absoluteUrl(mediaSrc(asMedia(c.cover))!, SITE_URL) } : {}),
  };

  return (
    <>
      {c.startDate && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <PageHeader
        eyebrow={ct.levels[c.level]}
        title={c.name}
        intro={c.summary ?? undefined}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.championships, path: "/championships" }, { label: c.name }]} />}
      />
      <section className="bg-white py-14 md:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {c.cover && (
              <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-[14px] bg-navy-800">
                <CmsImage media={c.cover} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
              </div>
            )}
            <RichText data={c.body} />
          </div>
          <aside className="grid content-start gap-4">
            <dl className="card grid gap-4 p-5">
              <div className="flex items-center justify-between"><dt className="sr-only">Status</dt><dd><StatusBadge status={c.status} locale={locale} /></dd></div>
              <div>
                <dt className="flex items-center gap-2 text-sm font-semibold text-muted"><CalendarDays size={16} aria-hidden /> {ct.dates}</dt>
                <dd className="mt-1 font-semibold text-navy-900">{dates || ct.datesTbc}</dd>
              </div>
              {c.venue && (
                <div>
                  <dt className="flex items-center gap-2 text-sm font-semibold text-muted"><MapPin size={16} aria-hidden /> {ct.venue}</dt>
                  <dd className="mt-1 font-semibold text-navy-900"><Maybe text={c.venue} /></dd>
                </div>
              )}
              {sport && (
                <div>
                  <dt className="flex items-center gap-2 text-sm font-semibold text-muted"><Trophy size={16} aria-hidden /> {ct.sport}</dt>
                  <dd className="mt-1"><Link href={href(locale, `/games/${sport.slug}`)} className="font-semibold text-royal-700 hover:underline">{sport.name}</Link></dd>
                </div>
              )}
            </dl>
            {prospectus && (
              <a href={mediaSrc(prospectus) ?? "#"} download className="btn btn-primary w-full">
                <FileDown size={18} aria-hidden /> {ct.prospectus}
              </a>
            )}
            <p className="text-[15px] text-muted">{ct.registerNote}</p>
          </aside>
        </div>
      </section>
      {albums.length > 0 && (
        <section className="py-14">
          <div className="container-site">
            <h2 className="display text-[32px] text-navy-900">{ct.gallery}</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {albums.map((a) => (
                <li key={a.id}><Link className="chip" href={href(locale, `/gallery/${a.slug}`)}>{a.title}{a.year ? ` · ${a.year}` : ""}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand title={t.home.ctaTitle} body={t.home.ctaBody} cta={t.home.ctaRegister} to={href(locale, "/register")} />
    </>
  );
}
