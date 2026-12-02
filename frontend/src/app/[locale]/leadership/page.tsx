import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { leaders, media } from "@/lib/site";
import { PageHeader } from "@/components/ui";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/leadership", t.leadership.metaTitle, t.leadership.metaDescription);
}

export default async function LeadershipPage({ params }: Props) {
  const { locale } = await params;
  const l = getDictionary(locale).leadership;
  return (
    <>
      <PageHeader eyebrow={l.eyebrow} title={l.title} intro={l.intro} />
      <section className="py-16 md:py-24">
        <div className="container-site">
          <ul className="grid gap-6 md:grid-cols-3">
            {leaders.map((p) => (
              <li key={p.name} className="card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={media.portrait(p.name)} alt={`${p.name}, ${p.role.en}`} loading="lazy" width={480} height={560} className="aspect-[6/7] w-full bg-navy-800 object-cover object-top" />
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-navy-900">{p.name}</h2>
                  <p className="mt-1 font-semibold text-gold-600">{p.role[locale]}</p>
                  <blockquote className="mt-4 border-l-2 border-gold-300 pl-4 text-ink-soft" lang="en">
                    “{p.quote}”
                  </blockquote>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-muted">{l.committeeNote}</p>
        </div>
      </section>
    </>
  );
}
