import { getDictionary, type Locale } from "@/i18n/config";
import { CmsPage, cmsPageMeta } from "@/components/CmsPage";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return cmsPageMeta(locale, "about", "/about");
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return <CmsPage locale={locale} slug="about" eyebrow={t.about.eyebrow} />;
}
