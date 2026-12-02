import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { reviews } from "@/lib/site";
import { CtaBand, PageHeader } from "@/components/ui";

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
  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} />
      <section className="py-16 md:py-20">
        <ul className="container-site grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((rv) => (
            <li key={rv.name} className="card flex flex-col p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-royal-50 px-3 py-1 text-sm font-semibold text-royal-700">{t.sports[rv.sport]}</span>
                <span className="text-gold-500" role="img" aria-label={r.starsLabel.replace("{n}", String(rv.stars))}>
                  {"★".repeat(rv.stars)}
                  <span className="text-line">{"★".repeat(5 - rv.stars)}</span>
                </span>
              </div>
              <blockquote className="mt-4 flex-1 text-ink-soft" lang="en">“{rv.text}”</blockquote>
              <p className="mt-5 font-bold text-navy-900">{rv.name}</p>
              <p className="text-sm text-muted">{rv.place}</p>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand title={r.ctaTitle} cta={r.ctaButton} to={href(locale, "/register")} />
    </>
  );
}
