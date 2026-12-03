import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getChampionships } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";
import { ChampionshipCard } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/championships", t.championships.metaTitle, t.championships.metaDescription);
}

export default async function ChampionshipsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const c = t.championships;
  const list = await getChampionships(locale);
  const order = { ongoing: 0, upcoming: 1, completed: 2 } as const;
  const sorted = [...list].sort((a, b) => order[a.status] - order[b.status]);
  const has = <K extends string>(keys: K[], pick: (x: (typeof list)[number]) => string) => keys.filter((k) => list.some((x) => pick(x) === k));

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        intro={c.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.championships }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {list.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              emptyLabel={t.common.empty}
              groups={[
                {
                  name: "status",
                  label: c.title,
                  allLabel: t.common.all,
                  options: has(Object.keys(c.status) as (keyof typeof c.status)[], (x) => x.status).map((k) => ({ value: k, label: c.status[k] })),
                },
                {
                  name: "level",
                  label: c.level,
                  allLabel: t.common.all,
                  options: has(Object.keys(c.levels) as (keyof typeof c.levels)[], (x) => x.level).map((k) => ({ value: k, label: c.levels[k] })),
                },
              ]}
              items={sorted.map((x) => ({ key: x.id, tags: { status: x.status, level: x.level }, node: <ChampionshipCard c={x} locale={locale} /> }))}
            />
          )}
          <p className="mt-10 text-muted">{c.registerNote}</p>
        </div>
      </section>
    </>
  );
}
