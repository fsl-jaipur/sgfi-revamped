import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getCreditedMedia } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, CmsImage, EmptyState, PhotoCredit } from "@/components/content";

// Every image with a photographer/licence credit (set in the admin's Media
// library), so Creative Commons attribution is met in one place as well as
// next to the photos themselves.

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/photo-credits", t.credits.metaTitle, t.credits.metaDescription);
}

export default async function PhotoCreditsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const c = t.credits;
  const photos = await getCreditedMedia(locale);

  return (
    <>
      <PageHeader
        eyebrow={t.footer.policies}
        title={c.title}
        intro={c.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: c.title }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site">
          {photos.length === 0 ? (
            <EmptyState>{c.empty}</EmptyState>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((m) => (
                <li key={m.id} className="card flex gap-4 p-4">
                  <CmsImage media={m} alt="" width={112} height={84} sizes="112px" className="aspect-[4/3] w-28 shrink-0 rounded-[10px] bg-navy-800 object-cover" />
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold text-navy-900">{m.alt}</p>
                    <p className="mt-1 break-words text-ink-soft">
                      <PhotoCredit media={m} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
