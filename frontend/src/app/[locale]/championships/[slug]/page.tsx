import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, CalendarDays, FileDown, MapPin, Trophy } from "lucide-react";
import { getDictionary, href, locales, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import { absoluteUrl, asDoc, asFile, asMedia, getAlbums, getChampionship, getParticipants, getResults, mediaSrc, slugsOf, type Game } from "@/lib/cms";
import { fill, formatDate, formatRange } from "@/lib/format";
import { resultRows } from "@/lib/records";
import { ResultsTable } from "@/components/ResultsTable";
import { EntryForm } from "@/components/EntryForm";
import { CtaBand, PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, Maybe, RichText } from "@/components/content";
import { StatusBadge } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// Every championship, SPL included, is rendered from the CMS here. Pages are
// rebuilt when content changes, and at least hourly so the entry form goes
// away once the deadline has passed (the backend refuses late entries anyway).
export const dynamicParams = true;
export const revalidate = 3600;

const DAY = 24 * 60 * 60 * 1000;
const IST = 5.5 * 60 * 60 * 1000;
/** Same rule as the backend: open, not completed, has categories, before the end of the deadline day (India time). */
const takesEntries = (c: { entriesOpen: boolean; status: string; categories: unknown[]; entryDeadline: string | null }) =>
  c.entriesOpen && c.status !== "completed" && c.categories.length > 0 && (!c.entryDeadline || Date.now() < Date.parse(c.entryDeadline) + DAY - IST);

export async function generateStaticParams() {
  const slugs = await slugsOf("championships");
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
  const results = resultRows((await getResults(locale)).filter((r) => r.championship?.id === c.id), locale, t.rankings.genders);
  const stages = c.stages ?? [];
  const categories = c.categories ?? [];
  const schedule = c.schedule ?? [];
  const open = takesEntries({ entriesOpen: c.entriesOpen, status: c.status, categories, entryDeadline: c.entryDeadline });
  const participants = (await getParticipants(slug, locale)).categories;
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
                <CmsImage media={c.cover} fill preload sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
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
            {c.entryDeadline && (open || c.status === "upcoming") && (
              <p className="card flex items-center gap-3 p-4 text-[15px]">
                <CalendarClock size={18} className="shrink-0 text-royal-600" aria-hidden />
                <span><span className="text-muted">{ct.entryDeadline}:</span> <span className="font-semibold text-navy-900">{formatDate(c.entryDeadline, locale)}</span></span>
              </p>
            )}
            {open && <a href="#enter" className="btn btn-primary w-full">{ct.entry.title}</a>}
            {prospectus && (
              <a href={mediaSrc(prospectus) ?? "#"} download className="btn btn-primary w-full">
                <FileDown size={18} aria-hidden /> {ct.prospectus}
              </a>
            )}
            {!open && <p className="text-[15px] text-muted">{ct.registerNote}</p>}
          </aside>
        </div>
      </section>
      {stages.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="container-site">
            <p className="eyebrow">{ct.formatEyebrow}</p>
            <h2 className="display mt-2 text-[32px] text-navy-900">{ct.formatTitle}</h2>
            <ol className="mt-8 grid gap-5 md:grid-cols-3">
              {stages.map((st, i) => (
                <li key={st.id} className="card p-6">
                  <p className="text-sm font-semibold text-royal-700">{st.label || String(i + 1)}</p>
                  <h3 className="mt-1 text-xl font-bold text-navy-900">{st.title}</h3>
                  {st.body && <p className="mt-2 text-ink-soft">{st.body}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
      {schedule.length > 0 && (
        <section className="bg-white py-14 md:py-20" aria-labelledby="schedule">
          <div className="container-site">
            <h2 id="schedule" className="display text-[32px] text-navy-900">{ct.scheduleTitle}</h2>
            <div className="card table-wrap mt-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">{ct.scheduleCols.date}</th>
                    <th scope="col">{ct.scheduleCols.time}</th>
                    <th scope="col">{ct.scheduleCols.what}</th>
                    <th scope="col">{ct.scheduleCols.where}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...schedule]
                    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""))
                    .map((row) => (
                      <tr key={row.id}>
                        <td className="whitespace-nowrap">{formatDate(row.date, locale, "short")}</td>
                        <td className="tabular-nums">{row.time ?? "—"}</td>
                        <td className="whitespace-normal font-semibold text-navy-900">{row.title}</td>
                        <td className="whitespace-normal">{row.venue ?? "—"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
      {categories.length > 0 && (
        <section id="enter" className="scroll-mt-24 py-14 md:py-20" aria-labelledby="categories">
          <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <h2 id="categories" className="display text-[32px] text-navy-900">{ct.categoriesTitle}</h2>
              <ul className="mt-6 grid gap-3">
                {categories.map((cat) => (
                  <li key={cat.id} className="card p-4">
                    <p className="font-semibold text-navy-900">{cat.name}</p>
                    <p className="mt-1 text-[15px] text-muted">
                      {[ct.categoryGender[cat.gender], cat.bornOnOrAfter ? fill(ct.bornOnOrAfter, { date: formatDate(cat.bornOnOrAfter, locale) }) : null].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            {open ? (
              <div>
                <p className="eyebrow">{ct.entry.eyebrow}</p>
                <h2 className="display mt-2 text-[32px] text-navy-900">{ct.entry.title}</h2>
                <p className="mt-3 max-w-2xl text-ink-soft">{ct.entry.intro}</p>
                <div className="mt-6">
                  <EntryForm t={t} slug={c.slug} categories={categories} registerHref={href(locale, "/register")} />
                </div>
              </div>
            ) : (
              <p className="self-start text-ink-soft lg:mt-16">{ct.registerNote}</p>
            )}
          </div>
        </section>
      )}
      {participants.length > 0 && (
        <section className="bg-white py-14 md:py-20" aria-labelledby="participants">
          <div className="container-site">
            <h2 id="participants" className="display text-[32px] text-navy-900">{ct.participantsTitle}</h2>
            <p className="mt-3 max-w-2xl text-ink-soft">{ct.participantsNote}</p>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {participants.map((cat) => (
                <section key={cat.id} className="card p-5" aria-label={cat.name}>
                  <h3 className="flex items-baseline justify-between gap-3 text-lg font-bold text-navy-900">
                    {cat.name}
                    <span className="text-sm font-semibold text-muted">{fill(ct.participantsCount, { n: cat.total })}</span>
                  </h3>
                  {cat.athletes.length > 0 && (
                    <ul className="mt-3 grid gap-2">
                      {cat.athletes.map((a, i) => (
                        <li key={`${a.name}-${i}`} className="text-[15px]">
                          <span className="font-semibold text-navy-900">{a.name}</span>
                          {(a.school || a.state) && <span className="text-muted"> · {[a.school, a.state].filter(Boolean).join(", ")}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {cat.total > cat.athletes.length && cat.athletes.length > 0 && (
                    <p className="mt-2 text-sm text-muted">{fill(ct.participantsMore, { n: cat.total - cat.athletes.length })}</p>
                  )}
                </section>
              ))}
            </div>
          </div>
        </section>
      )}
      {results.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="container-site">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-[32px] text-navy-900">{ct.resultsTitle}</h2>
              <Link href={href(locale, "/results")} className="font-semibold text-royal-700 hover:underline">{ct.allResults}</Link>
            </div>
            <ResultsTable
              rows={results.map((r) => ({ ...r, championship: null }))}
              labels={{ filter: t.results.filter, all: t.results.all, count: t.results.count, positions: t.results.positions, cols: t.results.cols }}
            />
          </div>
        </section>
      )}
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
