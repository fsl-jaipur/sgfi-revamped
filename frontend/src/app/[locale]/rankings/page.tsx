import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getRankings } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { RankingsBoard } from "@/components/RankingsBoard";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/rankings", t.rankings.metaTitle, t.rankings.metaDescription);
}

export default async function RankingsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const r = t.rankings;
  const rankings = await getRankings(locale);
  const any = rankings.states.length || rankings.schools.length || rankings.athletes.length;
  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} intro={r.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: r.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site">{any ? <RankingsBoard initial={rankings} t={t} locale={locale} /> : <EmptyState>{r.empty}</EmptyState>}</div>
      </section>
    </>
  );
}
