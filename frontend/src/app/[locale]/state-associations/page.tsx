import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { associations, contact } from "@/lib/site";
import { PageHeader } from "@/components/ui";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/state-associations", t.associations.metaTitle, t.associations.metaDescription);
}

export default async function AssociationsPage({ params }: Props) {
  const { locale } = await params;
  const a = getDictionary(locale).associations;
  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title} intro={a.intro} />
      <section className="py-16 md:py-20">
        <div className="container-site">
          <div className="card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">{a.cols.state}</th>
                  <th scope="col">{a.cols.unit}</th>
                  <th scope="col">{a.cols.affiliation}</th>
                  <th scope="col">{a.cols.region}</th>
                  <th scope="col">{a.cols.head}</th>
                </tr>
              </thead>
              <tbody>
                {associations.map((r) => (
                  <tr key={r.no}>
                    <th scope="row" className="!bg-transparent !text-[15px] !font-semibold !normal-case !tracking-normal !text-navy-900">{r.state}</th>
                    <td>{r.unit}</td>
                    <td className="font-mono text-[14px]">{r.no}</td>
                    <td>{a.regions[r.region]}</td>
                    <td>{r.head}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted">{a.note}</p>

          <div className="card mt-12 flex flex-col items-start gap-4 p-7 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">{a.ctaTitle}</h2>
              <p className="mt-1 text-ink-soft">{a.ctaBody}</p>
            </div>
            <a className="btn btn-primary" href={`mailto:${contact.email}`}>{a.ctaButton}</a>
          </div>
        </div>
      </section>
    </>
  );
}
