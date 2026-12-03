import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getSettings, getStateAssociations } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs } from "@/components/content";
import { AssociationsTable } from "@/components/AssociationsTable";

type Props = { params: Promise<{ locale: Locale }> };

const REGIONS = ["North", "South", "East", "West", "Central", "North-East"] as const;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/state-associations", t.associations.metaTitle, t.associations.metaDescription);
}

export default async function AssociationsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const a = t.associations;
  const [units, settings] = await Promise.all([getStateAssociations(locale), getSettings(locale)]);
  const regionLabel = (r: string) => (a.regions as Record<string, string>)[r] ?? r;
  const present = REGIONS.filter((r) => units.some((u) => u.region === r));

  return (
    <>
      <PageHeader
        eyebrow={a.eyebrow}
        title={a.title}
        intro={a.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.associations }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          <AssociationsTable
            rows={units.map((u) => ({
              id: u.id,
              state: u.state,
              unit: u.unitName,
              no: u.affiliationNumber ?? "",
              region: u.region,
              regionLabel: regionLabel(u.region),
              head: u.head ?? "",
            }))}
            regions={present.map((r) => ({ value: r, label: regionLabel(r) }))}
            labels={{ search: a.search, region: a.region, allRegions: a.allRegions, count: a.count, empty: a.empty, cols: a.cols }}
          />
          <p className="mt-4 text-sm text-muted">{a.note}</p>

          <div className="card mt-12 flex flex-col items-start gap-4 p-7 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">{a.ctaTitle}</h2>
              <p className="mt-1 text-ink-soft">{a.ctaBody}</p>
            </div>
            <a className="btn btn-primary" href={`mailto:${settings.email}`}>{a.ctaButton}</a>
          </div>
        </div>
      </section>
    </>
  );
}
