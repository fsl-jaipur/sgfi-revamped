import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getResults } from "@/lib/cms";
import { resultRows } from "@/lib/records";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { ResultsTable } from "@/components/ResultsTable";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/results", t.results.metaTitle, t.results.metaDescription);
}

export default async function ResultsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const r = t.results;
  const rows = resultRows(await getResults(locale), locale, t.rankings.genders);
  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} intro={r.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: r.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site">
          {rows.length ? (
            <ResultsTable rows={rows} labels={{ filter: r.filter, all: r.all, count: r.count, positions: r.positions, cols: r.cols }} />
          ) : (
            <EmptyState>{r.empty}</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
