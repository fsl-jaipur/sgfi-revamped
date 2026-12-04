import Link from "next/link";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getPlayers } from "@/lib/cms";
import { recordHref } from "@/lib/records";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { PlayersList } from "@/components/PlayersList";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/players", t.players.metaTitle, t.players.metaDescription);
}

export default async function PlayersPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const p = t.players;
  const players = (await getPlayers(locale)).map((x) => ({
    playerId: x.playerId,
    name: x.name,
    school: x.school,
    state: x.state,
    sport: x.sport?.name ?? null,
    href: recordHref(locale, x.playerId),
  }));
  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: p.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site">
          {players.length ? <PlayersList players={players} labels={{ search: p.search, count: p.count, noMatch: p.noMatch, view: p.view }} /> : <EmptyState>{p.empty}</EmptyState>}
          <p className="mt-10">
            <Link href={href(locale, "/verify")} className="font-semibold text-royal-700 hover:underline">{p.findById}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
