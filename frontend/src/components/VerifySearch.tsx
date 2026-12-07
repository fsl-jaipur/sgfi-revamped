"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, FileDown, Search } from "lucide-react";
import { href, type Dictionary, type Locale } from "@/i18n/config";
import { lookupRecord, type VerifyResult } from "@/app/[locale]/verify/actions";
import { MedalBadge } from "@/components/records";
import { certificateHref, eventLabel, RECORD_ID } from "@/lib/records";
import type { RecordResult, VerifyHit } from "@/lib/types";

type Labels = Dictionary["verify"];
type Positions = Dictionary["results"]["positions"];
type Genders = Dictionary["rankings"]["genders"];

/**
 * Player Record search by exact Player ID or Certificate ID (never Aadhaar).
 * The lookup runs on the server (lookupRecord → GET /api/public/verify/:id).
 * A link such as /en/verify/?id=SGFI-RJ-2026-000123 searches straight away.
 */
export function VerifySearch({ t, locale }: { t: Dictionary; locale: Locale }) {
  const v = t.verify;
  const inputId = useId();
  const params = useSearchParams();
  const linked = params.get("id");
  const [value, setValue] = useState(linked ?? "");
  const [invalid, setInvalid] = useState(() => linked !== null && !RECORD_ID.test(normalise(linked)));
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [pending, startTransition] = useTransition();

  const lookup = useCallback(
    (id: string) => startTransition(async () => setResult(await lookupRecord(id, locale))),
    [locale],
  );

  function search(raw: string) {
    const id = normalise(raw);
    setInvalid(!RECORD_ID.test(id));
    if (!RECORD_ID.test(id)) return setResult(null);
    lookup(id);
  }

  // Search once for an ID passed in the link (e.g. "View record" on the Players page).
  useEffect(() => {
    const id = linked ? normalise(linked) : "";
    if (RECORD_ID.test(id)) lookup(id);
  }, [linked, lookup]);

  return (
    <div className="grid grid-cols-1 gap-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(value);
        }}
        noValidate
        className="card p-6 md:p-8"
      >
        <label className="field-label" htmlFor={inputId}>{v.label}</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id={inputId}
            className="field-input font-mono uppercase placeholder:normal-case"
            placeholder={v.placeholder}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (invalid) setInvalid(false);
            }}
            aria-invalid={invalid || undefined}
            aria-describedby={`${inputId}-help`}
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
          />
          <button type="submit" className="btn btn-primary shrink-0" disabled={pending}>
            <Search size={18} aria-hidden /> {pending ? v.searching : v.search}
          </button>
        </div>
        <p id={`${inputId}-help`} className={invalid ? "field-error" : "field-hint"}>
          {invalid ? v.invalid : v.hint}
        </p>
      </form>

      <div aria-live="polite" aria-busy={pending}>
        {!pending && result && result.status !== "found" && <p className="card p-6 text-ink-soft">{v[result.status]}</p>}
        {!pending && result?.status === "found" && result.hit.kind === "player" && (
          <PlayerCard hit={result.hit} labels={v} positions={t.results.positions} genders={t.rankings.genders} locale={locale} />
        )}
        {!pending && result?.status === "found" && result.hit.kind === "certificate" && (
          <CertificateCard result={result.hit.result} labels={v} positions={t.results.positions} genders={t.rankings.genders} locale={locale} />
        )}
      </div>
    </div>
  );
}

const normalise = (raw: string) => raw.trim().toUpperCase();

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

function Facts({ items }: { items: [string, string | null | undefined][] }) {
  return (
    <dl className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
      {items.map(([k, val]) => (
        <div key={k} className="bg-white p-5">
          <dt className="text-sm text-muted">{k}</dt>
          <dd className="mt-1 font-semibold text-navy-900">{val || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function ChampionshipLink({ r, locale }: { r: RecordResult; locale: Locale }) {
  if (!r.championship) return <>—</>;
  return (
    <Link href={href(locale, `/championships/${r.championship.slug}`)} className="font-semibold text-royal-700 hover:underline">
      {r.championship.name}
    </Link>
  );
}

function PlayerCard({ hit, labels: v, positions, genders, locale }: { hit: Extract<VerifyHit, { kind: "player" }>; labels: Labels; positions: Positions; genders: Genders; locale: Locale }) {
  const { player, results } = hit;
  const count = (p: "gold" | "silver" | "bronze") => results.filter((r) => r.position === p).length;
  const [g, s, b] = [count("gold"), count("silver"), count("bronze")];
  return (
    <article className="card overflow-hidden">
      <header className="flex flex-wrap items-center gap-4 border-b border-line bg-navy-900 p-6 text-white">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-royal-600 text-xl font-bold" aria-hidden>
          {initials(player.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold">{player.name}</h2>
          <p className="font-mono text-sm text-white/75">{v.playerId}: {player.playerId}</p>
        </div>
      </header>
      <Facts
        items={[
          [v.school, player.school],
          [v.state, player.state],
          [v.sport, player.sport?.name],
          [v.medals, `${g + s + b} (${g} · ${s} · ${b})`],
        ]}
      />
      <div className="p-6">
        <h3 className="text-lg font-bold text-navy-900">{v.resultsTitle}</h3>
        {results.length === 0 ? (
          <p className="mt-3 text-ink-soft">{v.noResults}</p>
        ) : (
          <div className="table-wrap mt-4 rounded-[10px] border border-line">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">{v.cols.championship}</th>
                  <th scope="col">{v.cols.event}</th>
                  <th scope="col">{v.cols.position}</th>
                  <th scope="col">{v.cols.certificate}</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-normal"><ChampionshipLink r={r} locale={locale} /></td>
                    <td>
                      {r.game?.name && <span className="block text-sm text-muted">{r.game.name}</span>}
                      {eventLabel(r, genders) || "—"}
                    </td>
                    <td><MedalBadge position={r.position} label={positions[r.position]} /></td>
                    <td className="font-mono text-sm">
                      {r.certificateId ? (
                        <a href={certificateHref(r.certificateId)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-royal-700 hover:underline" aria-label={`${v.download}: ${r.certificateId}`}>
                          <FileDown size={15} aria-hidden /> {r.certificateId}
                        </a>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
}

function CertificateCard({ result: r, labels: v, positions, genders, locale }: { result: RecordResult; labels: Labels; positions: Positions; genders: Genders; locale: Locale }) {
  return (
    <article className="card overflow-hidden">
      <header className="flex flex-wrap items-center gap-4 border-b border-line bg-navy-900 p-6 text-white">
        <BadgeCheck size={40} className="shrink-0 text-gold-500" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold">{v.certificateTitle}</h2>
          <p className="font-mono text-sm text-white/75">{v.certificateId}: {r.certificateId}</p>
        </div>
      </header>
      <div className="grid gap-4 p-6">
        <p className="text-ink-soft">{v.certificateBody}</p>
        <p className="text-xl font-bold text-navy-900">{r.athleteName}</p>
        <div className="flex flex-wrap items-center gap-3">
          <MedalBadge position={r.position} label={positions[r.position]} />
          <span className="text-ink-soft">
            {[r.game?.name, eventLabel(r, genders)].filter(Boolean).join(" · ")}
          </span>
        </div>
        <p><ChampionshipLink r={r} locale={locale} /></p>
        {r.certificateId && (
          <p>
            <a href={certificateHref(r.certificateId)} target="_blank" rel="noopener" className="btn btn-primary">
              <FileDown size={18} aria-hidden /> {v.download}
            </a>
          </p>
        )}
      </div>
      <Facts
        items={[
          [v.school, r.school],
          [v.state, r.state],
          [v.playerId, r.playerId],
          [v.cols.championship, r.championship?.name],
        ]}
      />
    </article>
  );
}
