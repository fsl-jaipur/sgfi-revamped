import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/ui";
import { RegisterForm } from "@/components/RegisterForm";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/register", t.register.metaTitle, t.register.metaDescription);
}

export default async function RegisterPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return (
    <>
      <PageHeader eyebrow={t.register.eyebrow} title={t.register.title} intro={t.register.intro} />
      <section className="py-12 md:py-16">
        <div className="container-site max-w-3xl">
          <RegisterForm t={t} />
        </div>
      </section>
    </>
  );
}
