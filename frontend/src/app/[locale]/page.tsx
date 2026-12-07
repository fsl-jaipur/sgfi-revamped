import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Check } from "lucide-react";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import {
  asDoc,
  asMedia,
  getAlbums,
  getChampionships,
  getGames,
  getHomepage,
  getNews,
  getRankings,
  getResults,
  getTestimonials,
  mediaSrc,
  type Championship,
} from "@/lib/cms";
import { Gallery } from "@/components/Gallery";
import { CtaBand, SectionHeading } from "@/components/ui";
import { CmsImage, Maybe, PhotoCredit } from "@/components/content";
import { ChampionshipCard, NewsCard } from "@/components/cards";
import { TestimonialCard } from "@/components/Testimonial";
import { RecordDemo } from "@/components/record-demo/RecordDemo";
import { GameIcon } from "@/components/GameIcon";
import { ResultsTable } from "@/components/ResultsTable";
import { MedalTable } from "@/components/records";
import { resultRows } from "@/lib/records";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/", t.home.metaTitle, t.home.metaDescription);
}

function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link href={to} className="inline-flex min-h-11 items-center gap-2 font-semibold text-royal-700 hover:text-royal-600">
      {children} <ArrowRight size={18} aria-hidden />
    </Link>
  );
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const h = t.home;
  const [home, news, champs, games, testimonials, albums, results, rankings] = await Promise.all([
    getHomepage(locale),
    getNews(locale),
    getChampionships(locale),
    getGames(locale),
    getTestimonials(locale),
    getAlbums(locale),
    getResults(locale),
    getRankings(locale),
  ]);
  // Latest results: the medal winners of the most recent championship with published results.
  const rows = resultRows(results, locale, t.rankings.genders);
  const latest = rows.filter((row) => row.championship?.id === rows[0]?.championship?.id && row.position !== "participant").slice(0, 6);

  const featured = (home.featuredChampionships ?? []).map((c) => asDoc<Championship>(c)).filter((c): c is Championship => Boolean(c));
  const upcoming = (featured.length ? featured : champs.filter((c) => c.status !== "completed")).slice(0, 3);
  const featuredGames = games.filter((g) => g.featured);
  const photos = albums
    .flatMap((a) => a.images ?? [])
    .slice(0, 8)
    .flatMap((row) => {
      const m = asMedia(row.image);
      const src = mediaSrc(m);
      return m && src ? [{ src, alt: m.alt, credit: m.credit ? { text: m.credit, url: m.creditUrl ?? null } : null }] : [];
    });
  const heroSrc = mediaSrc(asMedia(home.heroImage));
  const achievements = home.achievements ?? [];
  const partners = home.partners ?? [];

  return (
    <>
      {/* Hero: athlete photography under a navy wash (Blueprint §2) */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        {heroSrc && <Image src={heroSrc} alt="" fill preload fetchPriority="high" sizes="100vw" quality={70} className="-z-20 object-cover object-center opacity-70" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/30" aria-hidden />
        <div className="container-site flex min-h-[560px] flex-col justify-center py-20 md:min-h-[640px]">
          {home.heroEyebrow && <p className="eyebrow !text-gold-300">{home.heroEyebrow}</p>}
          <h1 className="display mt-4 max-w-3xl text-[48px] sm:text-[64px] lg:text-[84px]">{home.headline}</h1>
          {home.heroBody && <p className="mt-6 max-w-xl text-lg text-white/85">{home.heroBody}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(locale, "/register")} className="btn btn-gold">{h.ctaRegister}</Link>
            <Link href={href(locale, "/championships")} className="btn btn-outline-light">{h.ctaChampionships}</Link>
          </div>
        </div>
        <PhotoCredit media={home.heroImage} className="absolute bottom-2 right-3 max-w-[90%] rounded bg-navy-950/75 px-2 py-0.5 text-right text-xs text-white/90" />
      </section>

      {/* Stats */}
      {home.stats && home.stats.length > 0 && (
        <section aria-labelledby="stats-heading" className="border-b border-line bg-white">
          <h2 id="stats-heading" className="sr-only">{h.statsHeading}</h2>
          <dl className="container-site grid grid-cols-2 divide-line py-8 md:grid-cols-4 md:divide-x">
            {home.stats.map((s) => (
              <div key={s.id} className="flex flex-col gap-2 px-2 py-4 text-center md:px-6">
                <dt className="text-[15px] text-muted">{s.label}</dt>
                <dd className="order-first font-display text-[44px] font-bold leading-none text-navy-900 md:text-[52px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Upcoming championships */}
      {upcoming.length > 0 && (
        <section className="bg-white py-20 md:py-24">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow={h.championshipsEyebrow} title={h.championshipsTitle} />
              <MoreLink to={href(locale, "/championships")}>{h.championshipsAll}</MoreLink>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((c) => (
                <li key={c.id} className="flex"><ChampionshipCard c={c} locale={locale} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Latest results and medal tally */}
      {latest.length > 0 && (
        <section className="border-t border-line bg-white py-20 md:py-24">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow={h.resultsEyebrow} title={h.resultsTitle} />
              <MoreLink to={href(locale, "/results")}>{h.resultsAll}</MoreLink>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <ResultsTable rows={latest} labels={{ filter: t.results.filter, all: t.results.all, count: t.results.count, positions: t.results.positions, cols: t.results.cols }} />
              {rankings.states.length > 0 && (
                <div>
                  <h3 className="mb-4 text-2xl font-bold text-navy-900">{h.tallyTitle}</h3>
                  <MedalTable rows={rankings.states.slice(0, 5)} labels={t.rankings.cols} caption={h.tallyTitle} />
                  <p className="mt-4"><MoreLink to={href(locale, "/rankings")}>{h.rankingsAll}</MoreLink></p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Player ID & verified certificates */}
      <section className="overflow-hidden bg-paper py-20 md:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <SectionHeading eyebrow={h.recordEyebrow} title={h.recordTitle} body={h.recordBody} />
            <ul className="mt-6 grid gap-3">
              {h.recordPoints.map((p) => (
                <li key={p} className="flex gap-3 text-ink-soft">
                  <span className="mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-royal-100 text-royal-700">
                    <Check size={13} strokeWidth={3} aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-8"><MoreLink to={href(locale, "/verify")}>{h.recordCta}</MoreLink></div>
          </div>
          <RecordDemo />
        </div>
      </section>

      {/* Latest news */}
      {news.length > 0 && (
        <section className="bg-white py-20 md:py-24">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow={h.newsEyebrow} title={h.newsTitle} />
              <MoreLink to={href(locale, "/news")}>{h.newsAll}</MoreLink>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {news.slice(0, 3).map((n) => (
                <li key={n.id} className="flex"><NewsCard n={n} locale={locale} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Featured games */}
      <section className="py-20 md:py-24">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow={h.gamesEyebrow} title={h.gamesTitle} body={h.gamesBody} />
            <MoreLink to={href(locale, "/games")}>{h.gamesAll}</MoreLink>
          </div>
          <ul className="mt-10 grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
            {featuredGames.map((g) => (
              <li key={g.id}>
                <Link href={href(locale, `/games/${g.slug}`)} className="group flex h-full flex-col items-center gap-2 rounded-[14px] border border-line bg-white px-1 py-4 text-center transition-colors hover:border-royal-600 sm:gap-3 sm:px-2 sm:py-5">
                  <GameIcon game={g} className="transition-colors group-hover:bg-royal-100" />
                  <span className="text-sm font-semibold leading-tight text-navy-900 sm:text-[15px]">{g.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Achievements & testimonials (replaces the separate reviews page over time) */}
      {(achievements.length > 0 || testimonials.length > 0) && (
        <section className="bg-white py-20 md:py-24">
          <div className="container-site">
            <SectionHeading eyebrow={h.achievementsEyebrow} title={h.achievementsTitle} />
            {achievements.length > 0 && (
              <ul className="mt-10 grid gap-4 md:grid-cols-3">
                {achievements.map((a) => (
                  <li key={a.id} className="flex gap-4 rounded-[14px] bg-navy-900 p-6 text-white">
                    <Award size={28} aria-hidden className="shrink-0 text-gold-300" />
                    <div>
                      <p className="text-lg font-bold"><Maybe text={a.title} className="!bg-transparent !text-gold-300" /></p>
                      {a.detail && <p className="mt-1 text-white/80"><Maybe text={a.detail} className="!bg-transparent !text-gold-300" /></p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {testimonials.length > 0 && (
              <>
                <ul className="mt-8 grid gap-5 md:grid-cols-3">
                  {testimonials.slice(0, 3).map((r) => (
                    <li key={r.id} className="flex"><TestimonialCard r={r} starsLabel={t.reviews.starsLabel} /></li>
                  ))}
                </ul>
                <div className="mt-6"><MoreLink to={href(locale, "/reviews")}>{h.testimonialsAll}</MoreLink></div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Gallery */}
      {photos.length > 0 && (
        <section className="bg-navy-900 py-20 text-white md:py-24">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading light eyebrow={h.galleryEyebrow} title={h.galleryTitle} />
              <Link href={href(locale, "/gallery")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-gold-300 hover:text-white">
                {t.nav.gallery} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <div className="mt-10">
              <Gallery photos={photos} prevLabel={h.galleryPrev} nextLabel={h.galleryNext} />
            </div>
          </div>
        </section>
      )}

      {/* Partners */}
      {partners.length > 0 && (
        <section aria-labelledby="partners-heading" className="border-t border-line bg-white py-14">
          <div className="container-site">
            <h2 id="partners-heading" className="text-center text-sm font-bold uppercase tracking-[0.14em] text-muted">{h.partnersTitle}</h2>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
              {partners.map((p) => {
                const logo = p.logo ? <CmsImage media={p.logo} alt={p.name} width={140} height={56} sizes="140px" className="h-14 w-auto object-contain" /> : <span className="font-semibold text-navy-900">{p.name}</span>;
                return (
                  <li key={p.id}>
                    {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">{logo}</a> : logo}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* About teaser */}
      <section className="py-20 md:py-24">
        <div className={`container-site grid items-center gap-10 ${home.aboutImage ? "md:grid-cols-2" : ""}`}>
          {home.aboutImage && (
            <figure>
              <CmsImage media={home.aboutImage} width={720} height={540} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-[14px] bg-navy-800 object-cover" />
              <figcaption className="mt-2 text-xs text-muted"><PhotoCredit media={home.aboutImage} /></figcaption>
            </figure>
          )}
          <div>
            <SectionHeading eyebrow={h.aboutEyebrow} title={h.aboutTitle} body={h.aboutBody} />
            <Link href={href(locale, "/about")} className="btn btn-outline mt-8">{h.aboutCta}</Link>
          </div>
        </div>
      </section>

      <CtaBand title={h.ctaTitle} body={h.ctaBody} cta={h.ctaRegister} to={href(locale, "/register")} />
    </>
  );
}
