import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { media, sports, stats } from "@/lib/site";
import { Gallery } from "@/components/Gallery";
import { CtaBand, SectionHeading } from "@/components/ui";
import { RecordDemo } from "@/components/record-demo/RecordDemo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/", t.home.metaTitle, t.home.metaDescription);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const h = t.home;

  return (
    <>
      {/* Hero: athlete photography under a navy wash (Blueprint §2) */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.hero} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-center opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/30" aria-hidden />
        <div className="container-site flex min-h-[560px] flex-col justify-center py-20 md:min-h-[640px]">
          <p className="eyebrow !text-gold-300">{h.heroEyebrow}</p>
          <h1 className="display mt-4 max-w-3xl text-[48px] sm:text-[64px] lg:text-[84px]">{h.heroTitle}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/85">{h.heroBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(locale, "/register")} className="btn btn-gold">
              {h.ctaRegister}
            </Link>
            <Link href={href(locale, "/championships/spl")} className="btn btn-outline-light">
              {h.ctaChampionships}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-labelledby="stats-heading" className="border-b border-line bg-white">
        <h2 id="stats-heading" className="sr-only">{h.statsHeading}</h2>
        <dl className="container-site grid grid-cols-2 divide-line py-8 md:grid-cols-4 md:divide-x">
          {stats.map((s) => (
            <div key={s.key} className="flex flex-col gap-2 px-2 py-4 text-center md:px-6">
              <dt className="text-[15px] text-muted">{h.stats[s.key]}</dt>
              <dd className="order-first font-display text-[44px] font-bold leading-none text-navy-900 md:text-[52px]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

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
            <Link href={href(locale, "/verify")} className="mt-8 inline-flex items-center gap-2 font-semibold text-royal-700 hover:text-royal-600">
              {h.recordCta} <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <RecordDemo />
        </div>
      </section>

      {/* Games */}
      <section className="bg-white py-20 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow={h.gamesEyebrow} title={h.gamesTitle} body={h.gamesBody} />
          <ul className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {sports.map((s) => (
              <li key={s.key} className="flex flex-col items-center gap-3 rounded-[14px] border border-line bg-paper px-2 py-5 text-center">
                {s.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={media.sportIcon(s.icon)} alt="" loading="lazy" width={44} height={44} className="size-11 object-contain" />
                ) : (
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-gold-100 font-display text-xl font-bold text-gold-600" aria-hidden>
                    {t.sports[s.key].charAt(0)}
                  </span>
                )}
                <span className="text-[15px] font-semibold text-navy-900">{t.sports[s.key]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-navy-900 py-20 text-white md:py-24">
        <div className="container-site">
          <SectionHeading light eyebrow={h.galleryEyebrow} title={h.galleryTitle} />
          <div className="mt-10">
            <Gallery photos={media.gallery} prevLabel={h.galleryPrev} nextLabel={h.galleryNext} />
          </div>
        </div>
      </section>

      {/* About teaser */}
      <section className="bg-white py-20 md:py-24">
        <div className="container-site grid items-center gap-10 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.heroSecondary} alt="A young cricketer batting during an SGFI school tournament" loading="lazy" width={720} height={540} className="aspect-[4/3] w-full rounded-[14px] bg-navy-800 object-cover" />
          <div>
            <SectionHeading eyebrow={h.aboutEyebrow} title={h.aboutTitle} body={h.aboutBody} />
            <Link href={href(locale, "/about")} className="btn btn-outline mt-8">
              {h.aboutCta}
            </Link>
          </div>
        </div>
      </section>

      <CtaBand title={h.ctaTitle} body={h.ctaBody} cta={h.ctaRegister} to={href(locale, "/register")} />
    </>
  );
}
