import Link from "next/link";

/** Navy page header used at the top of every inner page. */
export function PageHeader({ eyebrow, title, intro, crumbs }: { eyebrow: string; title: string; intro?: string; crumbs?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden
        style={{ background: "radial-gradient(60% 120% at 100% 0%, rgb(33 85 214 / 0.55), transparent 60%)" }}
      />
      <div className="container-site relative py-12 md:py-16">
        {crumbs}
        <p className="eyebrow !text-gold-300">{eyebrow}</p>
        <h1 className="display mt-3 max-w-3xl text-[44px] md:text-[64px]">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-white/80">{intro}</p>}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, body, light }: { eyebrow: string; title: string; body?: string; light?: boolean }) {
  return (
    <div className="max-w-2xl">
      <p className={`eyebrow ${light ? "!text-gold-300" : ""}`}>{eyebrow}</p>
      <h2 className={`display mt-3 text-[36px] md:text-[48px] ${light ? "text-white" : "text-navy-900"}`}>{title}</h2>
      {body && <p className={`mt-4 text-lg ${light ? "text-white/80" : "text-ink-soft"}`}>{body}</p>}
    </div>
  );
}

export function CtaBand({ title, body, cta, to }: { title: string; body?: string; cta: string; to: string }) {
  return (
    <section className="bg-royal-700 text-white">
      <div className="container-site flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="display text-[34px] md:text-[44px]">{title}</h2>
          {body && <p className="mt-2 max-w-xl text-white/85">{body}</p>}
        </div>
        <Link href={to} className="btn btn-gold shrink-0">
          {cta}
        </Link>
      </div>
    </section>
  );
}
