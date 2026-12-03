import Link from "next/link";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getGames } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs } from "@/components/content";
import { GameIcon } from "@/components/GameIcon";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/games", t.games.metaTitle, t.games.metaDescription);
}

export default async function GamesPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const g = t.games;
  const games = await getGames(locale);
  const pillars = Object.keys(g.pillars) as (keyof typeof g.pillars)[];

  return (
    <>
      <PageHeader
        eyebrow={g.eyebrow}
        title={g.title}
        intro={g.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.games }]} />}
      />
      <div className="py-12 md:py-16">
        {pillars.map((p) => {
          const list = games.filter((x) => x.pillar === p);
          if (!list.length) return null;
          return (
            <section key={p} aria-labelledby={`pillar-${p}`} className="container-site py-6">
              <h2 id={`pillar-${p}`} className="display text-[30px] text-navy-900 md:text-[36px]">{g.pillars[p]}</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {list.map((game) => (
                  <li key={game.id}>
                    <Link
                      href={href(locale, `/games/${game.slug}`)}
                      className="group flex h-full flex-col items-center gap-3 rounded-[14px] border border-line bg-white px-2 py-5 text-center transition-colors hover:border-royal-600"
                    >
                      <GameIcon game={game} className="transition-colors group-hover:bg-royal-100" />
                      <span className="font-semibold text-navy-900">{game.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
