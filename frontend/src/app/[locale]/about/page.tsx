import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { PageHeader, SectionHeading } from "@/components/ui";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/about", t.about.metaTitle, t.about.metaDescription);
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const a = getDictionary(locale).about;
  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title} />
      <section className="bg-white py-16 md:py-20">
        <div className="container-site grid max-w-3xl gap-6 text-lg text-ink-soft">
          <p>{a.p1}</p>
          <p>{a.p2}</p>
        </div>
      </section>
      <section className="py-16 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow={a.pillarsEyebrow} title={a.pillarsTitle} />
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {a.pillars.map((p, i) => (
              <li key={p.title} className="card p-6 md:p-7">
                <span className="font-display text-[40px] font-bold leading-none text-gold-500">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl font-bold text-navy-900">{p.title}</h3>
                <p className="mt-2 text-ink-soft">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
