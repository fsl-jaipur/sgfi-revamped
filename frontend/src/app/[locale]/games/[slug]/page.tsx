import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";
import { getDictionary, locales, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asFile, getChampionships, getGame, mediaSrc, slugsOf } from "@/lib/cms";
import { PageHeader, SectionHeading } from "@/components/ui";
import { Breadcrumbs, CmsImage, Maybe } from "@/components/content";
import { ChampionshipCard } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await slugsOf("games");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const game = await getGame(slug, locale);
  if (!game) return {};
  const t = getDictionary(locale);
  return pageMeta(locale, `/games/${slug}`, `${game.name} — SGFI`, game.description || t.games.metaDescription);
}

export default async function GamePage({ params }: Props) {
  const { locale, slug } = await params;
  const game = await getGame(slug, locale);
  if (!game) notFound();
  const t = getDictionary(locale);
  const g = t.games;
  const rules = asFile(game.rules);
  const championships = (await getChampionships(locale)).filter((c) => (typeof c.sport === "object" ? c.sport?.id : c.sport) === game.id);

  return (
    <>
      <PageHeader
        eyebrow={g.pillars[game.pillar]}
        title={game.name}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.games, path: "/games" }, { label: game.name }]} />}
      />
      <section className="bg-white py-14 md:py-20">
        <div className="container-site grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {game.icon && <CmsImage media={game.icon} alt="" width={72} height={72} sizes="72px" className="mb-6 size-[72px] object-contain" />}
            {game.description && <p className="text-lg text-ink-soft"><Maybe text={game.description} /></p>}
          </div>
          <aside className="grid content-start gap-6">
            {game.categories && game.categories.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-bold text-navy-900">{g.categories}</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {game.categories.map((c) => (
                    <li key={c.id} className="rounded-full bg-royal-50 px-3 py-1 text-[15px] font-semibold text-royal-700">{c.label}</li>
                  ))}
                </ul>
              </div>
            )}
            {rules && (
              <div className="card p-5">
                <h2 className="text-lg font-bold text-navy-900">{g.rules}</h2>
                <a href={mediaSrc(rules) ?? "#"} className="btn btn-outline mt-3 w-full" download>
                  <FileDown size={18} aria-hidden /> {g.rulesDownload}
                </a>
              </div>
            )}
          </aside>
        </div>
      </section>
      <section className="py-14 md:py-20">
        <div className="container-site">
          <SectionHeading eyebrow={game.name} title={g.championships} />
          {championships.length === 0 ? (
            <p className="mt-6 text-muted">{g.noChampionships}</p>
          ) : (
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {championships.map((c) => (
                <li key={c.id} className="flex"><ChampionshipCard c={c} locale={locale} /></li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
