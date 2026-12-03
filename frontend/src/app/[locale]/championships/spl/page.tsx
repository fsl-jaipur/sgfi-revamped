import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { splFixtures, splTable } from "@/lib/site";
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
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="display text-[34px] text-navy-900">{s.tableTitle}</h2>
            <div className="card table-wrap mt-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">{s.tableCols.pos}</th>
                    <th scope="col">{s.tableCols.team}</th>
                    <th scope="col" className="!text-right">{s.tableCols.p}</th>
                    <th scope="col" className="!text-right">{s.tableCols.w}</th>
                    <th scope="col" className="!text-right">{s.tableCols.l}</th>
                    <th scope="col" className="!text-right">{s.tableCols.nrr}</th>
                    <th scope="col" className="!text-right">{s.tableCols.pts}</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {splTable.map((r, i) => (
                    <tr key={r.team} className={i < 4 ? "" : "text-muted"}>
                      <td>{i + 1}</td>
                      <td className="font-semibold text-navy-900">{r.team}</td>
                      <td className="text-right">{r.p}</td>
                      <td className="text-right">{r.w}</td>
                      <td className="text-right">{r.l}</td>
                      <td className="text-right">{r.nrr}</td>
                      <td className="text-right font-bold">{r.pts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-muted">{s.tableNote}</p>
          </div>
          <div>
            <h2 className="display text-[34px] text-navy-900">{s.fixturesTitle}</h2>
            <div className="card table-wrap mt-6">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">{s.fixtureCols.date}</th>
                    <th scope="col">{s.fixtureCols.fixture}</th>
                    <th scope="col">{s.fixtureCols.venue}</th>
                    <th scope="col">{s.fixtureCols.time}</th>
                  </tr>
                </thead>
                <tbody>
                  {splFixtures.map((f) => (
                    <tr key={f.date + f.fixture}>
                      <td className="tabular-nums">{f.date}</td>
                      <td className="font-semibold text-navy-900">{f.fixture}</td>
                      <td>{f.venue}</td>
                      <td>{f.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title={s.ctaTitle} body={s.ctaBody} cta={s.ctaButton} to={href(locale, "/register")} />
    </>
  );
}
