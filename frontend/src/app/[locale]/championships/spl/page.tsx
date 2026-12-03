import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { CtaBand, PageHeader, SectionHeading } from "@/components/ui";
import { Breadcrumbs } from "@/components/content";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/championships/spl", t.spl.metaTitle, t.spl.metaDescription);
}

export default async function SplPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const s = t.spl;
  return (
    <>
      <PageHeader eyebrow={s.eyebrow} title={s.title} intro={s.intro} crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.championships, path: "/championships" }, { label: s.title }]} />} />
      <section className="bg-white py-16 md:py-20">
        <div className="container-site grid max-w-3xl gap-5 text-lg text-ink-soft">
          <p>{s.p1}</p>
          <p>{s.p2}</p>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container-site">
          <SectionHeading eyebrow={s.formatEyebrow} title={s.formatTitle} />
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {s.stages.map((st) => (
              <li key={st.label} className="card p-6">
                <p className="eyebrow">{st.label}</p>
                <h3 className="mt-2 text-xl font-bold text-navy-900">{st.title}</h3>
                <p className="mt-2 text-ink-soft">{st.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="container-site">
          <div className="card flex flex-col gap-3 p-7 md:p-10">
            <h2 className="display text-[30px] text-navy-900 md:text-[34px]">{s.liveTitle}</h2>
            <p className="max-w-2xl text-lg text-ink-soft">{s.liveBody}</p>
          </div>
        </div>
      </section>

      <CtaBand title={s.ctaTitle} body={s.ctaBody} cta={s.ctaButton} to={href(locale, "/register")} />
    </>
  );
}
