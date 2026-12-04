import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getRankings } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { MedalTable } from "@/components/records";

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
  const { states, schools } = await getRankings();
  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} intro={r.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: r.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site">
          {states.length || schools.length ? (
            <>
              <p className="mb-8 text-ink-soft">{r.note}</p>
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                {[
                  { title: r.states, rows: states },
                  { title: r.schools, rows: schools },
                ].map((table) => (
                  <section key={table.title}>
                    <h2 className="mb-4 text-2xl font-bold text-navy-900">{table.title}</h2>
                    {table.rows.length ? <MedalTable rows={table.rows} labels={r.cols} caption={table.title} /> : <EmptyState>{r.empty}</EmptyState>}
                  </section>
                ))}
              </div>
            </>
          ) : (
            <EmptyState>{r.empty}</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
