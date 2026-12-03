import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDictionary, href, locales, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { SITE_URL, media as siteMedia } from "@/lib/site";
import { absoluteUrl, asMedia, getNews, getNewsPost, mediaSrc, slugsOf } from "@/lib/cms";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, RichText } from "@/components/content";
import { NewsCard } from "@/components/cards";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

// New posts render on first request, then stay static until the next publish.
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await slugsOf("news");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const post = await getNewsPost(slug, locale);
  if (!post) return {};
  return pageMeta(locale, `/news/${slug}`, `${post.title} — SGFI`, post.excerpt || post.title, {
    image: mediaSrc(asMedia(post.cover)),
    type: "article",
    publishedTime: post.date,
  });
}

export default async function NewsPostPage({ params }: Props) {
  const { locale, slug } = await params;
  const post = await getNewsPost(slug, locale);
  if (!post) notFound();
  const t = getDictionary(locale);
  const n = t.news;
  const more = (await getNews(locale)).filter((p) => p.id !== post.id).slice(0, 3);
  const cover = mediaSrc(asMedia(post.cover));

  // schema.org NewsArticle (Blueprint §11)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title.slice(0, 110),
    datePublished: post.date,
    dateModified: post.updatedAt,
    inLanguage: locale === "hi" ? "hi-IN" : "en-IN",
    mainEntityOfPage: `${SITE_URL}${href(locale, `/news/${slug}`)}`,
    image: [absoluteUrl(cover ?? siteMedia.logo, SITE_URL)],
    author: { "@type": "Organization", name: "Student Games Federation of India", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Student Games Federation of India", logo: { "@type": "ImageObject", url: `${SITE_URL}${siteMedia.logo}` } },
    ...(post.excerpt ? { description: post.excerpt } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        eyebrow={`${n.categories[post.category]} · ${formatDate(post.date, locale)}`}
        title={post.title}
        intro={post.excerpt ?? undefined}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.news, path: "/news" }, { label: post.title }]} />}
      />
      <article className="bg-white py-12 md:py-16">
        <div className="container-site max-w-3xl">
          {post.cover && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-[14px] bg-navy-800">
              <CmsImage media={post.cover} fill priority sizes="(min-width: 800px) 736px, 100vw" className="object-cover" />
            </div>
          )}
          <RichText data={post.body} />
          <p className="mt-12">
            <Link href={href(locale, "/news")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-royal-700 hover:text-royal-600">
              <ArrowLeft size={18} aria-hidden /> {n.back}
            </Link>
          </p>
        </div>
      </article>
      {more.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="container-site">
            <h2 className="display text-[32px] text-navy-900">{n.related}</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <li key={p.id} className="flex"><NewsCard n={p} locale={locale} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
