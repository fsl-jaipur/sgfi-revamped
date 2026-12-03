import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asDoc, getCoaches, type Game } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/coaches-officials", t.coaches.metaTitle, t.coaches.metaDescription);
}

export default async function CoachesPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const c = t.coaches;
  const people = await getCoaches(locale);
  const roles = (Object.keys(c.roles) as (keyof typeof c.roles)[]).filter((r) => people.some((p) => p.role === r));

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        intro={c.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.coaches }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {people.length === 0 ? (
            <EmptyState>{c.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              emptyLabel={t.common.empty}
              groups={[{ name: "role", label: c.title, allLabel: c.allRoles, options: roles.map((r) => ({ value: r, label: c.roles[r] })) }]}
              items={people.map((p) => {
                const sport = asDoc<Game>(p.sport);
                return {
                  key: p.id,
                  tags: { role: p.role },
                  node: (
                    <article className="card flex w-full items-center gap-4 p-5">
                      <CmsImage media={p.photo} alt="" width={72} height={72} sizes="72px" className="size-[72px] shrink-0 rounded-full bg-navy-800 object-cover" />
                      <div>
                        <h2 className="text-lg font-bold text-navy-900">{p.name}</h2>
                        <p className="font-semibold text-gold-600">{c.roles[p.role]}</p>
                        <p className="text-[15px] text-muted">{[sport?.name, p.state].filter(Boolean).join(" · ")}</p>
                      </div>
                    </article>
                  ),
                };
              })}
            />
          )}
        </div>
      </section>
    </>
  );
}
