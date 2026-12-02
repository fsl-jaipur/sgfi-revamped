"use client"

// Built with the Stageshow kit (src/vendor/stageshow). Parts are imported from
// their own files so only what this demo uses is bundled.
import { Stage } from '@/vendor/stageshow/stage'
import { Bar } from '@/vendor/stageshow/window'
import type { Act } from '@/vendor/stageshow/act'
import { Avatar, Check, Icon, Row } from '@/vendor/stageshow/parts'
import { Badge } from '@/vendor/stageshow/controls'
import { Collapse, Connector, Count, Roll } from '@/vendor/stageshow/motion'
import { QR_PATH, QR_SIZE } from './qr'
import './record.css'

// SGFI athlete record, a cursorless system story played once in view.
// Copied from examples/payout-flow: the profile rises in, a new result lands
// at the top of its list and the gold count rolls; the profile slides aside
// as the certificate arrives; a line ties the result to its certificate; the
// certificate verifies, and that is where it rests.

type S = { step: number; verified: boolean }
const START: S = { step: 0, verified: false }

const script = async (a: Act<S>) => {
  await a.wait(300)
  a.mark('reveal')
  a.put({ step: 1 }) // the profile rises in
  await a.wait(1100)
  a.mark('result')
  a.put({ step: 2 }) // a new result drops in at the top, the rows below make room
  await a.wait(700)
  a.put({ step: 3 }) // the gold count rolls a beat later
  await a.wait(1300)
  a.mark('certificate')
  a.put({ step: 4 }) // the profile slides aside as the certificate arrives
  await a.wait(1300)
  a.put({ step: 5 }) // the line draws from the result to the certificate
  await a.wait(1200)
  a.mark('verify')
  a.put({ verified: true }) // the certificate verifies: the payoff, held
}

const OLD_ROWS = [{ w: 58, medal: 'Silver' }, { w: 44, medal: 'Gold' }, { w: 52, medal: 'Bronze' }] as const

export function RecordDemo() {
  return (
    <Stage<S>
      width={640}
      height={386}
      compact={{ below: 600, width: 358, height: 580 }}
      initial={START}
      play="once"
      poster={{ step: 5, verified: true }}
      script={script}
      className="sr"
    >
      {(s, rect, layout) => {
        const compact = layout === 'compact'
        const row = rect('new-result')
        const card = rect('certificate')
        return (
          <>
            <div className="sr-wash" />
            <section className="sr-profile" data-in={s.step >= 1 || undefined} data-aside={s.step >= 4 || undefined}>
              <div className="sr-who">
                <Avatar name="Ananya Rathore" tone="accent" size={40} />
                <div className="sr-who__text">
                  <div className="sr-name">Ananya Rathore</div>
                  <div className="sr-id">SGFI-RJ-2026-000412</div>
                </div>
              </div>

              <div className="sr-medals">
                <div className="sr-medal">
                  <span className="sr-dot" data-medal="gold" />
                  <Count className="sr-medal__n" value={s.step >= 3 ? 3 : 2} duration={700} />
                  <span className="sr-muted">Gold</span>
                </div>
                <div className="sr-medal">
                  <span className="sr-dot" data-medal="silver" />
                  <span className="sr-medal__n">2</span>
                  <span className="sr-muted">Silver</span>
                </div>
                <div className="sr-medal">
                  <span className="sr-dot" data-medal="bronze" />
                  <span className="sr-medal__n">1</span>
                  <span className="sr-muted">Bronze</span>
                </div>
              </div>

              <div className="sr-head">
                <span className="sr-strong">Results</span>
                <Bar w={44} h={5} tone={2} />
              </div>

              <Collapse open={s.step >= 2} reveal="drop">
                <div className="sr-row sr-row--new" data-target="new-result">
                  <Row
                    pad={0}
                    title="State Kabaddi Meet"
                    subtitle="Under-17 · Jaipur"
                    meta={<Badge tone="warning" className="sr-gold">Gold</Badge>}
                  />
                </div>
              </Collapse>
              {OLD_ROWS.map((r, i) => (
                <div className="sr-row" key={i}>
                  <Row pad={0} title={<Bar w={r.w * 2} h={6} tone={3} />} subtitle={<Bar w={r.w + 20} h={5} tone={2} />} meta={<span className="sr-chip" data-medal={r.medal.toLowerCase()} />} />
                </div>
              ))}
            </section>

            <section className="sr-cert" data-target="certificate" data-in={s.step >= 4 || undefined}>
              <div className="sr-cert__head" style={{ ['--i' as string]: 0 }}>
                <span className="sr-cert__mark">
                  <Icon name="star" size={14} filled />
                </span>
                <span className="sr-strong">Certificate of Merit</span>
              </div>
              <div className="sr-cert__body" style={{ ['--i' as string]: 1 }}>
                <svg className="sr-qr" viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`} role="img" aria-label="QR code linking to the certificate's verification page">
                  <rect x={-2} y={-2} width={QR_SIZE + 4} height={QR_SIZE + 4} fill="#fff" />
                  <path d={QR_PATH} fill="currentColor" shapeRendering="crispEdges" />
                </svg>
                <div className="sr-fields">
                  <div className="sr-field">
                    <span className="sr-muted">Certificate</span>
                    <span className="sr-mono">CERT-2026-000412</span>
                  </div>
                  <div className="sr-field">
                    <span className="sr-muted">Position</span>
                    <span>Gold · Kabaddi</span>
                  </div>
                </div>
              </div>
              <div className="sr-status" style={{ ['--i' as string]: 2 }} data-verified={s.verified || undefined}>
                <Check on={s.verified} pending={!s.verified} size={14} />
                <Roll variant="fade">{s.verified ? 'Verified by SGFI' : 'Issuing'}</Roll>
              </div>
            </section>

            {row.width > 0 && card.width > 0 && (
              <Connector
                show={s.step >= 5}
                from={{ x: compact ? row.x - 6 : row.x + row.width + 6, y: row.y + row.height / 2 }}
                to={{ x: card.x, y: compact ? card.y + 24 : row.y + row.height / 2 }}
                route={compact ? 'v' : 'straight'}
              />
            )}

          </>
        )
      }}
    </Stage>
  )
}
