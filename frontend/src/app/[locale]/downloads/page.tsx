import { FileText } from "lucide-react";
import { getDictionary, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { asFile, getDownloads, mediaSrc } from "@/lib/cms";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs, EmptyState } from "@/components/content";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  return pageMeta(locale, "/downloads", t.downloads.metaTitle, t.downloads.metaDescription);
}

const size = (bytes?: number | null) => (bytes ? `${(bytes / 1024 / 1024).toFixed(bytes > 1024 * 1024 ? 1 : 2)} MB` : "");
const ext = (name?: string | null) => (name?.split(".").pop() ?? "").toUpperCase();

export default async function DownloadsPage({ params }: Props) {
  const { locale } = await params;
  const t = getDictionary(locale);
  const d = t.downloads;
  const items = await getDownloads(locale);
  const groups = (Object.keys(d.categories) as (keyof typeof d.categories)[])
    .map((cat) => ({ cat, list: items.filter((x) => x.category === cat) }))
    .filter((g) => g.list.length);

  return (
    <>
      <PageHeader
        eyebrow={d.eyebrow}
        title={d.title}
        intro={d.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav.downloads }]} />}
      />
      <section className="py-16 md:py-20">
        <div className="container-site grid gap-12">
          {groups.length === 0 && <EmptyState>{t.common.empty}</EmptyState>}
          {groups.map(({ cat, list }) => (
            <section key={cat} aria-labelledby={`dl-${cat}`}>
              <h2 id={`dl-${cat}`} className="display text-[30px] text-navy-900">{d.categories[cat]}</h2>
              <ul className="card mt-5 divide-y divide-line">
                {list.map((x) => {
                  const f = asFile(x.file);
                  const url = mediaSrc(f);
                  return (
                    <li key={x.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:px-6">
                      <FileText size={26} aria-hidden className="shrink-0 text-royal-600" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-navy-900">{x.title}</p>
                        <p className="text-sm text-muted">{[x.year, ext(f?.filename), size(f?.filesize)].filter(Boolean).join(" · ")}</p>
                      </div>
                      {url && (
                        <a href={url} download className="btn btn-outline !min-h-11">
                          {t.common.download}
                          <span className="sr-only">: {x.title}</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
