import type { Locale } from "@/i18n/config";
import { ComingSoon, soonMeta } from "@/components/ComingSoon";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return soonMeta(locale, "rankings");
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <ComingSoon locale={locale} kind="rankings" />;
}
