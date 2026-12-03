import { asDoc, type Game, type Testimonial } from "@/lib/cms";

export function TestimonialCard({ r, starsLabel }: { r: Testimonial; starsLabel: string }) {
  const sport = asDoc<Game>(r.sport);
  return (
    <figure className="card flex w-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        {sport ? <span className="rounded-full bg-royal-50 px-3 py-1 text-sm font-semibold text-royal-700">{sport.name}</span> : <span />}
        <span className="text-gold-500" role="img" aria-label={starsLabel.replace("{n}", String(r.stars))}>
          {"★".repeat(r.stars)}
          <span className="text-line">{"★".repeat(5 - r.stars)}</span>
        </span>
      </div>
      <blockquote className="mt-4 flex-1 text-ink-soft">“{r.text}”</blockquote>
      <figcaption className="mt-5">
        <span className="block font-bold text-navy-900">{r.name}</span>
        {r.place && <span className="text-sm text-muted">{r.place}</span>}
      </figcaption>
    </figure>
  );
}
