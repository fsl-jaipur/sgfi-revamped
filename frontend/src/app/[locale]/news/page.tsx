import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getNews } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { ChipFilter } from "@/components/ChipFilter";
import { NewsCard } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/news", t.news.metaTitle, t.news.metaDescription);
}

export default async function NewsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const n = t.news;
  const posts = await getNews(locale);
  const cats = (Object.keys(n.categories) as (keyof typeof n.categories)[]).filter((c) => posts.some((p) => p.category === c));

  return (
    <>
      <PageHeader
        eyebrow={n.eyebrow}
        title={n.title}
        intro={n.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.news }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {posts.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ChipFilter
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              emptyLabel={t.common.empty}
              pageSize={12}
              pager={{ previous: t.common.previous, next: t.common.next, page: t.common.page }}
              groups={[{ name: "category", label: t.common.category, allLabel: t.common.all, options: cats.map((c) => ({ value: c, label: n.categories[c] })) }]}
              items={posts.map((p) => ({ key: p.id, tags: { category: p.category }, node: <NewsCard n={p} locale={locale} /> }))}
            />
          )}
        </div>
      </section>
    </>
  );
}
