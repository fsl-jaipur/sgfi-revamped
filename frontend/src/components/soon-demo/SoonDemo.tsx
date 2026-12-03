"use client";

// Built with the Stageshow kit (src/vendor/stageshow); gold: examples/loading.
// A still of the feature's own screen, its data still a skeleton: the window,
// title and column heads are real, every value is a bar. No invented results,
// rankings or names (Phase 1 rule: no fake data). The shimmer says "on its way";
// reduced motion stops it.
import { Stage } from "@/vendor/stageshow/stage";
import { Bar, Window } from "@/vendor/stageshow/window";
import { Badge } from "@/vendor/stageshow/controls";
import { QrCode } from "lucide-react";
import "./soon.css";

export type SoonLabels = {
  url: string;
  title: string;
  cols: string[];
  stats?: string[];
  certificates?: string;
  verified?: string;
  idLabel?: string;
};

const NAME_W = [96, 78, 108, 84, 92];
const SUB_W = [58, 70, 52, 64, 60];
const MEDALS = ["gold", "silver", "bronze"] as const;

function Sk({ w, h = 8, r }: { w: number; h?: number; r?: number }) {
  return <Bar w={w} h={h} r={r ?? h / 2} tone={2} className="sd-sk" />;
}

function Table({ kind, labels }: { kind: "results" | "rankings"; labels: SoonLabels }) {
  return (
    <>
      <div className="sd-filters" aria-hidden>
        <Sk w={70} h={24} r={12} />
        <Sk w={56} h={24} r={12} />
        <Sk w={64} h={24} r={12} />
      </div>
      <div className={`sd-row sd-row--cols sd-row--${kind}`}>
        {labels.cols.map((c, i) => (
          <span key={c} className={i === labels.cols.length - 1 ? "sd-end" : undefined}>{c}</span>
        ))}
      </div>
      {NAME_W.map((w, i) => (
        <div key={i} className={`sd-row sd-row--${kind}`} style={{ ["--i" as string]: i }}>
          <span className="sd-rank">{i + 1}</span>
          <span className="sd-who">
            <Sk w={28} h={28} r={14} />
            <span className="sd-lines">
              <Sk w={w} />
              <Sk w={SUB_W[i]!} h={6} />
            </span>
          </span>
          {kind === "results" && <span className="sd-mid"><Sk w={SUB_W[(i + 2) % 5]!} /></span>}
          <span className="sd-end">
            {kind === "results" && i < 3 ? <span className="sd-medal" data-medal={MEDALS[i]} /> : <Sk w={kind === "rankings" ? 40 : 30} />}
          </span>
        </div>
      ))}
    </>
  );
}

function Profile({ labels }: { labels: SoonLabels }) {
  return (
    <>
      <div className="sd-profile">
        <Sk w={52} h={52} r={26} />
        <div className="sd-lines">
          <Sk w={132} h={10} />
          <span className="sd-id">
            <span className="sd-muted">{labels.idLabel}</span>
            <Sk w={118} h={7} />
          </span>
        </div>
      </div>
      <div className="sd-stats">
        {labels.stats?.map((s, i) => (
          <div key={s} className="sd-stat" style={{ ["--i" as string]: i }}>
            <Sk w={28} h={14} r={4} />
            <span className="sd-muted">{s}</span>
          </div>
        ))}
      </div>
      <div className="sd-subhead">{labels.certificates}</div>
      {[0, 1].map((i) => (
        <div key={i} className="sd-cert" style={{ ["--i" as string]: i + 3 }}>
          <span className="sd-qr"><QrCode size={16} strokeWidth={1.5} /></span>
          <span className="sd-lines">
            <Sk w={[124, 104][i]!} />
            <Sk w={[84, 96][i]!} h={6} />
          </span>
          <Badge tone="success">{labels.verified}</Badge>
        </div>
      ))}
    </>
  );
}

export function SoonDemo({ kind, labels }: { kind: "results" | "rankings" | "players"; labels: SoonLabels }) {
  return (
    <Stage
      width={600}
      height={360}
      compact={{ below: 600, width: 358, height: 420 }}
      initial={{}}
      play="once"
      className="sd"
    >
      {() => (
        <Window url={labels.url} className="sd-win">
          <div className="sd-body" role="img" aria-label={labels.title}>
            <div className="sd-title">{labels.title}</div>
            {kind === "players" ? <Profile labels={labels} /> : <Table kind={kind} labels={labels} />}
          </div>
        </Window>
      )}
    </Stage>
  );
}
