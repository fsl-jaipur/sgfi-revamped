import { notFound } from "next/navigation";
import { getDictionary, type Locale } from "@/i18n/config";
import { getPage } from "@/lib/cms";
import { pageMeta } from "@/lib/meta";
import { fill, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, RichText } from "@/components/content";

// One component for the rich-text pages edited in the CMS:
// About, Vision & Mission, Privacy Policy and Terms of Use.

export async function cmsPageMeta(locale: Locale, slug: string, path: string) {
  const page = await getPage(slug, locale);
  if (!page) return {};
  const t = getDictionary(locale);
  const description = page.metaDescription || page.intro || fill(t.policy.metaDescription, { title: page.title });
  return pageMeta(locale, path, `${page.title} — SGFI`, description);
}

export async function CmsPage({ locale, slug, eyebrow, showUpdated }: { locale: Locale; slug: string; eyebrow: string; showUpdated?: boolean }) {
  const page = await getPage(slug, locale);
  if (!page) notFound();
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={page.title}
        intro={page.intro ?? undefined}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: page.title }]} />}
      />
      <section className="bg-white py-14 md:py-20">
        <div className="container-site max-w-3xl">
          {showUpdated && (
            <p className="mb-8 text-sm text-muted">
              {t.common.lastUpdated}: <time dateTime={page.updatedAt}>{formatDate(page.updatedAt, locale)}</time>
            </p>
          )}
          <RichText data={page.body} />
        </div>
      </section>
    </>
  );
}
