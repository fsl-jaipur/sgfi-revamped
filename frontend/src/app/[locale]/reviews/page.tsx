import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getTestimonials } from "@/lib/cms";
import { CtaBand, PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";
import { TestimonialCard } from "@/components/Testimonial";

// Kept until SGFI confirms it can go; the homepage now carries the same
// testimonials in its "Achievements & testimonials" block.

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/reviews", t.reviews.metaTitle, t.reviews.metaDescription);
}

export default async function ReviewsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const r = t.reviews;
  const list = await getTestimonials(locale);
  return (
    <>
      <PageHeader
        eyebrow={r.eyebrow}
        title={r.title}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.reviews }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {list.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.map((rv) => (
                <li key={rv.id} className="flex"><TestimonialCard r={rv} starsLabel={r.starsLabel} /></li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <CtaBand title={r.ctaTitle} cta={r.ctaButton} to={href(locale, "/register")} />
    </>
  );
}
