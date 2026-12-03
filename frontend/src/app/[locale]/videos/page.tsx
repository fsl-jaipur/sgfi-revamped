import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asDoc, getVideos, type Championship } from "@/lib/cms";
import { fill } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";
import { LiteYouTube, youtubeId } from "@/components/LiteYouTube";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/videos", t.videos.metaTitle, t.videos.metaDescription);
}

export default async function VideosPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const v = t.videos;
  const videos = (await getVideos(locale)).flatMap((x) => {
    const id = youtubeId(x.youtubeUrl);
    return id ? [{ ...x, ytId: id }] : [];
  });
  const years = [...new Set(videos.map((x) => x.year).filter((y): y is number => typeof y === "number"))].sort((a, b) => b - a);

  return (
    <>
      <PageHeader
        eyebrow={v.eyebrow}
        title={v.title}
        intro={v.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.videos }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {videos.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-6 md:grid-cols-2"
              emptyLabel={t.common.empty}
              groups={[{ name: "year", label: t.common.year, allLabel: t.common.allYears, options: years.map((y) => ({ value: String(y), label: String(y) })) }]}
              items={videos.map((x) => {
                const c = asDoc<Championship>(x.championship);
                return {
                  key: x.id,
                  tags: { year: x.year ? String(x.year) : "" },
                  node: (
                    <figure className="w-full">
                      <LiteYouTube id={x.ytId} title={x.title} playLabel={fill(v.play, { title: x.title })} />
                      <figcaption className="mt-3">
                        <span className="block text-lg font-bold text-navy-900">{x.title}</span>
                        <span className="text-[15px] text-muted">{[x.year, c?.name].filter(Boolean).join(" · ")}</span>
                      </figcaption>
                    </figure>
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
