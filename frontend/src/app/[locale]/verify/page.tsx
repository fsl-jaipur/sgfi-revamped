import { Suspense } from "react";
import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/ui";
import { VerifySearch } from "@/components/VerifySearch";
import { Breadcrumbs } from "@/components/content";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/verify", t.verify.metaTitle, t.verify.metaDescription);
}

export default async function VerifyPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader eyebrow={t.verify.eyebrow} title={t.verify.title} intro={t.verify.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.verify.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site max-w-4xl">
          {/* Suspense: the search reads ?id= from the URL on a statically built page. */}
          <Suspense>
            <VerifySearch t={t} locale={locale} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
