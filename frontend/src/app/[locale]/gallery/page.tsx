import Link from "next/link";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asDoc, getAlbums, type Championship } from "@/lib/cms";
import { fill } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/gallery", t.gallery.metaTitle, t.gallery.metaDescription);
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const g = t.gallery;
  const albums = await getAlbums(locale);
  const years = [...new Set(albums.map((a) => a.year).filter((y): y is number => typeof y === "number"))].sort((a, b) => b - a);
  const champs = new Map<string, string>();
  for (const a of albums) {
    const c = asDoc<Championship>(a.championship);
    if (c) champs.set(c.id, c.name);
  }

  return (
    <>
      <PageHeader
        eyebrow={g.eyebrow}
        title={g.title}
        intro={g.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.gallery }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {albums.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              emptyLabel={t.common.empty}
              groups={[
                { name: "year", label: t.common.year, allLabel: t.common.allYears, options: years.map((y) => ({ value: String(y), label: String(y) })) },
                { name: "championship", label: t.common.championship, allLabel: t.common.allChampionships, options: [...champs].map(([value, label]) => ({ value, label })) },
              ]}
              items={albums.map((a) => {
                const c = asDoc<Championship>(a.championship);
                const first = a.images?.[0]?.image;
                return {
                  key: a.id,
                  tags: { year: a.year ? String(a.year) : "", championship: c?.id ?? "" },
                  node: (
                    <article className="card relative w-full overflow-hidden">
                      <div className="relative aspect-[4/3] bg-navy-800">
                        <CmsImage media={first} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                      </div>
                      <div className="p-5">
                        <h2 className="text-xl font-bold text-navy-900">
                          <Link href={href(locale, `/gallery/${a.slug}`)} className="after:absolute after:inset-0 hover:text-royal-700">{a.title}</Link>
                        </h2>
                        <p className="text-[15px] text-muted">
                          {[a.year, c?.name, fill(g.photos, { n: a.images?.length ?? 0 })].filter(Boolean).join(" · ")}
                        </p>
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
