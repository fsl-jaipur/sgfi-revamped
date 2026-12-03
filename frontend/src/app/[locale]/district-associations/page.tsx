import { Mail, Phone } from "lucide-react";
import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asDoc, getDistrictAssociations, type StateAssociation } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/district-associations", t.districts.metaTitle, t.districts.metaDescription);
}

export default async function DistrictsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const d = t.districts;
  const districts = await getDistrictAssociations(locale);
  const states = new Map<string, string>();
  for (const x of districts) {
    const s = asDoc<StateAssociation>(x.state);
    if (s) states.set(s.id, s.state);
  }

  return (
    <>
      <PageHeader
        eyebrow={d.eyebrow}
        title={d.title}
        intro={d.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.districts }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {districts.length === 0 ? (
            <EmptyState>{d.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              emptyLabel={t.common.empty}
              groups={[
                {
                  name: "state",
                  label: d.state,
                  allLabel: d.allStates,
                  options: [...states].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)),
                },
              ]}
              items={districts.map((x) => {
                const s = asDoc<StateAssociation>(x.state);
                return {
                  key: x.id,
                  tags: { state: s?.id ?? "" },
                  node: (
                    <article className="card w-full p-5">
                      <h2 className="text-xl font-bold text-navy-900">{x.district}</h2>
                      {s && <p className="text-sm font-semibold text-gold-600">{s.state}</p>}
                      {x.head && <p className="mt-3 text-ink-soft">{d.cols.head}: {x.head}</p>}
                      <div className="mt-3 grid gap-1 text-[15px]">
                        {x.phone && (
                          <a href={`tel:${x.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2 text-royal-700 hover:underline">
                            <Phone size={16} aria-hidden /> {x.phone}
                          </a>
                        )}
                        {x.email && (
                          <a href={`mailto:${x.email}`} className="inline-flex min-h-11 items-center gap-2 break-all text-royal-700 hover:underline">
                            <Mail size={16} aria-hidden /> {x.email}
                          </a>
                        )}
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
