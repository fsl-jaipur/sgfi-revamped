import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { getLeaders } from "@/lib/cms";
import { PageHeader, SectionHeading } from "@/components/ui";
import { Breadcrumbs, CmsImage, EmptyState, Maybe } from "@/components/content";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/leadership", t.leadership.metaTitle, t.leadership.metaDescription);
}

export default async function LeadershipPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const l = t.leadership;
  const people = await getLeaders(locale);
  const founders = people.filter((p) => !p.committee);
  const committee = people.filter((p) => p.committee);

  return (
    <>
      <PageHeader
        eyebrow={l.eyebrow}
        title={l.title}
        intro={l.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.leadership }]} />}
      />
      <section className="py-16 md:py-24">
        <div className="container-site">
          <ul className="grid gap-6 md:grid-cols-3">
            {founders.map((p) => (
              <li key={p.id} className="card overflow-hidden">
                <CmsImage
                  media={p.photo}
                  alt={`${p.name}, ${p.role}`}
                  width={480}
                  height={560}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[6/7] w-full bg-navy-800 object-cover object-top"
                />
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-navy-900">{p.name}</h2>
                  <p className="mt-1 font-semibold text-gold-600">{p.role}</p>
                  {p.quote && (
                    <blockquote className="mt-4 border-l-2 border-gold-300 pl-4 text-ink-soft">“{p.quote}”</blockquote>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="container-site">
          <SectionHeading eyebrow={l.eyebrow} title={l.committeeTitle} />
          <div className="mt-10">
            {committee.length === 0 ? (
              <EmptyState>{l.committeeNote}</EmptyState>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {committee.map((p) => (
                  <li key={p.id} className="card flex items-center gap-4 p-5">
                    <CmsImage media={p.photo} alt="" width={64} height={64} sizes="64px" className="size-16 shrink-0 rounded-full bg-navy-800 object-cover" />
                    <div>
                      <p className="font-bold text-navy-900"><Maybe text={p.name} /></p>
                      <p className="text-[15px] text-muted"><Maybe text={p.role} /></p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
