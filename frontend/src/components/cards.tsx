import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { asDoc, type Championship, type Game, type News } from "@/lib/cms";
import { formatDate, formatRange } from "@/lib/format";
import { CmsImage, Maybe } from "@/components/content";

export function StatusBadge({ status, locale }: { status: Championship["status"]; locale: Locale }) {
  const t = getDictionary(locale).championships;
  const tone =
    status === "ongoing" ? "bg-success-soft text-success" : status === "completed" ? "bg-paper text-muted" : "bg-royal-100 text-royal-700";
  return <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${tone}`}>{t.status[status]}</span>;
}

export function ChampionshipCard({ c, locale }: { c: Championship; locale: Locale }) {
  const t = getDictionary(locale).championships;
  const sport = asDoc<Game>(c.sport);
  const dates = formatRange(c.startDate, c.endDate, locale) || t.datesTbc;
  return (
    <article className="card relative flex w-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] bg-navy-800">
        <CmsImage media={c.cover} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={c.status} locale={locale} />
          <span className="text-[13px] font-bold uppercase tracking-wide text-gold-600">{t.levels[c.level]}</span>
        </div>
        <h3 className="mt-3 text-xl font-bold text-navy-900">
          <Link href={href(locale, `/championships/${c.slug}`)} className="after:absolute after:inset-0 hover:text-royal-700">
            {c.name}
          </Link>
        </h3>
        {sport && <p className="text-[15px] text-muted">{sport.name}</p>}
        <div className="mt-auto grid gap-1 pt-4 text-[15px] text-ink-soft">
          <span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden className="text-royal-600" /> {dates}</span>
          {c.venue && <span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden className="text-royal-600" /> <Maybe text={c.venue} /></span>}
        </div>
      </div>
    </article>
  );
}

export function NewsCard({ n, locale }: { n: News; locale: Locale }) {
  const t = getDictionary(locale).news;
  return (
    <article className="card relative flex w-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] bg-navy-800">
        <CmsImage media={n.cover} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] font-bold uppercase tracking-wide text-gold-600">
          {t.categories[n.category]} · <time dateTime={n.date}>{formatDate(n.date, locale)}</time>
        </p>
        <h3 className="mt-2 text-xl font-bold leading-snug text-navy-900">
          <Link href={href(locale, `/news/${n.slug}`)} className="after:absolute after:inset-0 hover:text-royal-700">
            <Maybe text={n.title} />
          </Link>
        </h3>
        {n.excerpt && <p className="mt-2 line-clamp-3 text-ink-soft"><Maybe text={n.excerpt} /></p>}
      </div>
    </article>
  );
}
