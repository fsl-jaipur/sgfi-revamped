import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getSettings } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { RegisterForm } from "@/components/RegisterForm";
import { Breadcrumbs } from "@/components/content";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/register", t.register.metaTitle, t.register.metaDescription);
}

export default async function RegisterPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const settings = await getSettings(locale);
  return (
    <>
      <PageHeader eyebrow={t.register.eyebrow} title={t.register.title} intro={t.register.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.register.title }]} />} />
      <section className="py-12 md:py-16">
        <div className="container-site max-w-3xl">
          <RegisterForm t={t} email={settings.email} whatsapp={settings.whatsapp} />
        </div>
      </section>
    </>
  );
}
