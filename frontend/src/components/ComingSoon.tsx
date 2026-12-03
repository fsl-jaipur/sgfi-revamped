import Link from "next/link";
import { Check } from "lucide-react";
import { getDictionary, href, type Locale } from "@/i18n/config";
import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/ui";
import { Breadcrumbs } from "@/components/content";
import { SoonDemo } from "@/components/soon-demo/SoonDemo";

// Phase 1 placeholder for features that arrive with Phase 2 (results,
// rankings, public player profiles). Explains what is coming; shows no data.

export type SoonKind = "results" | "rankings" | "players";

export function soonMeta(locale: Locale, kind: SoonKind) {
  const s = getDictionary(locale).soon[kind];
  return pageMeta(locale, `/${kind}`, s.metaTitle, s.metaDescription);
}

export function ComingSoon({ locale, kind }: { locale: Locale; kind: SoonKind }) {
  const t = getDictionary(locale);
  const s = t.soon[kind];
  const demo = t.soon.demo[kind];
  return (
    <>
      <PageHeader
        eyebrow={t.soon.eyebrow}
        title={s.title}
        intro={s.intro}
        crumbs={<Breadcrumbs locale={locale} homeLabel={t.common.home} label={t.common.breadcrumb} items={[{ label: t.nav[kind] }]} />}
      />
      <section className="overflow-hidden py-16 md:py-24">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 className="display text-[34px] text-navy-900 md:text-[42px]">{t.soon.planned}</h2>
            <ul className="mt-6 grid gap-3">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 text-ink-soft">
                  <span className="mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-royal-100 text-royal-700">
                    <Check size={13} strokeWidth={3} aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-ink-soft">{t.soon.notify}</p>
            <Link href={href(locale, "/contact")} className="btn btn-primary mt-4">{t.soon.contact}</Link>
          </div>
          <SoonDemo
            kind={kind}
            labels={{
              url: `studentgames.ind.in/${locale}/${kind}/`,
              title: demo.title,
              cols: "cols" in demo ? [...demo.cols] : [],
              ...("stats" in demo ? { stats: [...demo.stats], idLabel: demo.idLabel, certificates: demo.certificates, verified: demo.verified } : {}),
            }}
          />
        </div>
      </section>
    </>
  );
}
