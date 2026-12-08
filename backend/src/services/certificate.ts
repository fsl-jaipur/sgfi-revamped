import fs from "node:fs/promises";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type Color, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import { env } from "../config/env.js";

// SGFI certificate as a one-page A4 landscape PDF, drawn on request from a
// published result, so it always matches the record. The QR code opens the
// site's verify page with the Certificate ID filled in.
// Layout: navy panel on the left (logo, medal, IDs), tricolour stripe, cream
// body on the right. Measurements are in px of the 1123 × 794 design and
// converted to PDF points by the helpers below.
// Fonts (assets/fonts, SIL OFL): DM Serif Display, Oswald, Inter, Latin only;
// enter names in English. Characters the fonts lack are left out.

export type CertificateData = {
  certificateId: string;
  athleteName: string;
  school: string | null;
  state: string | null;
  playerId: string | null;
  position: "gold" | "silver" | "bronze" | "participant";
  game: string | null;
  event: string | null;
  ageGroup: string | null;
  gender: string | null;
  championship: string | null;
  venue: string | null;
  startDate: Date | null;
  endDate: Date | null;
};

const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);

const C = {
  panel: hex("#0c1f4a"),
  ring: hex("#1b2e5c"),
  navy: hex("#0c1f4a"),
  ink: hex("#0e1a2e"),
  inkSoft: hex("#3c4a63"),
  muted: hex("#6b7280"),
  panelMuted: hex("#a9b3c9"),
  cream: hex("#faf7f0"),
  white: rgb(1, 1, 1),
  saffron: hex("#f28c28"),
  green: hex("#1e8f4e"),
  rust: hex("#b0601a"),
  gold: hex("#c39b3f"),
};

const MEDAL: Record<CertificateData["position"], { label: string; rim: Color; face: Color; text: Color }> = {
  gold: { label: "GOLD", rim: hex("#b8860b"), face: hex("#eab94a"), text: hex("#3d2c05") },
  silver: { label: "SILVER", rim: hex("#8b95a5"), face: hex("#d5dbe3"), text: hex("#1f2937") },
  bronze: { label: "BRONZE", rim: hex("#8a4f22"), face: hex("#cf8b54"), text: hex("#3b1d07") },
  participant: { label: "PARTICIPANT", rim: hex("#1a3a6e"), face: hex("#2155d6"), text: hex("#ffffff") },
};
const GENDER: Record<string, string> = { boys: "Boys", girls: "Girls", mixed: "Mixed" };

const asset = (p: string) => new URL(`../../assets/${p}`, import.meta.url);
const FONT_FILES = {
  serif: "fonts/dm-serif-display-latin-400-normal.woff",
  serifItalic: "fonts/dm-serif-display-latin-400-italic.woff",
  display: "fonts/oswald-latin-500-normal.woff",
  sans: "fonts/inter-latin-400-normal.woff",
  sansBold: "fonts/inter-latin-600-normal.woff",
} as const;
type FontKey = keyof typeof FONT_FILES;
let files: Promise<{ logo: Buffer; fonts: Record<FontKey, Buffer> }> | null = null;
const loadFiles = () =>
  (files ??= (async () => {
    const keys = Object.keys(FONT_FILES) as FontKey[];
    const bufs = await Promise.all(keys.map((k) => fs.readFile(asset(FONT_FILES[k]))));
    return { logo: await fs.readFile(asset("logo.png")), fonts: Object.fromEntries(keys.map((k, i) => [k, bufs[i]])) as Record<FontKey, Buffer> };
  })());

/** Verification page for a certificate (what the QR code opens). */
export const verifyUrl = (certificateId: string) => `${env.siteUrl}/en/verify/?id=${encodeURIComponent(certificateId)}`;

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);

// Design px → PDF points (A4 landscape 842 × 595).
const S = 0.75;
const W = 842;
const H = 595;
const X = (px: number) => px * S;
const Y = (px: number) => H - px * S;

export async function certificatePdf(c: CertificateData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`SGFI certificate ${c.certificateId}`);
  pdf.setAuthor("Student Games Federation of India");
  pdf.setSubject(`${c.athleteName}, ${c.championship ?? ""}`);
  const page = pdf.addPage([W, H]);

  const { logo: logoBytes, fonts: fontBytes } = await loadFiles();
  const f = {} as Record<FontKey, PDFFont>;
  for (const k of Object.keys(FONT_FILES) as FontKey[]) f[k] = await pdf.embedFont(fontBytes[k], { subset: true });
  const t = new Writer(page);

  // ── Left panel ──────────────────────────────────────────────
  rect(page, 0, 0, 286, 794, C.panel);
  // Faint concentric arcs low in the panel (the body drawn after covers their right side).
  for (const r of [427, 467, 507]) {
    page.drawCircle({ x: X(143), y: Y(1040), size: r * S, borderColor: C.white, borderWidth: 0.75, borderOpacity: 0.09 });
  }

  // Logo in a ringed white disc.
  page.drawCircle({ x: X(150), y: Y(118), size: 80 * S, color: C.ring });
  page.drawCircle({ x: X(150), y: Y(118), size: 72 * S, color: C.white });
  const logo = await pdf.embedPng(logoBytes);
  page.drawImage(logo, { x: X(150 - 68), y: Y(118 + 68), width: 136 * S, height: 136 * S });

  t.spaced("STUDENT GAMES FEDERATION", f.display, 15, 150, 226, C.white, 2.1, "center");
  t.spaced("OF INDIA", f.display, 15, 150, 247, C.white, 2.1, "center");

  // Medal: saffron and green ribbons, then the disc over their ends.
  const medal = MEDAL[c.position];
  path(page, "M120 298 L152 298 L134 372 L100 372 Z", C.saffron);
  path(page, "M150 298 L182 298 L200 372 L166 372 Z", C.green);
  page.drawCircle({ x: X(150), y: Y(404), size: 60 * S, color: medal.rim });
  page.drawCircle({ x: X(150), y: Y(404), size: 52 * S, color: medal.face });
  page.drawSvgPath(starPath(150, 390, 9.5, 4), { x: 0, y: H, scale: S, borderColor: medal.text, borderWidth: 1.4 / S });
  t.fit(medal.label, f.display, 22, 150, 425, medal.text, 1.5, "center", 92);

  // IDs at the foot of the panel.
  t.spaced("CERTIFICATE ID", f.sans, 11, 36, 670, C.panelMuted, 1.1);
  t.fit(c.certificateId, f.sansBold, 15, 36, 693, C.white, 0, "left", 230);
  if (c.playerId) {
    t.spaced("PLAYER ID", f.sans, 11, 36, 723, C.panelMuted, 1.1);
    t.fit(c.playerId, f.sansBold, 15, 36, 746, C.white, 0, "left", 230);
  }

  // ── Tricolour stripe and body ───────────────────────────────
  rect(page, 286, 0, 5, 794, C.saffron);
  rect(page, 291, 0, 3, 794, C.white);
  rect(page, 294, 0, 6, 794, C.green);
  rect(page, 300, 0, 823, 794, C.cream);

  const L = 372; // body left edge
  const R = 1050; // body right edge
  const championship = shown(c.championship);
  const year = c.startDate ? fmt(c.startDate, { year: "numeric" }) : null;
  const kicker = [championship, year && !championship?.includes(year) ? year : null].filter(Boolean).join(" · ");
  if (kicker) t.fit(kicker.toUpperCase(), f.display, 13, L, 72, C.rust, 3.9, "left", R - L);

  t.spaced("Certificate", f.serif, 84, L - 3, 163, C.navy);
  hline(page, L, 428, 195, 3, C.saffron);
  t.spaced(c.position === "participant" ? "OF PARTICIPATION" : "OF MERIT", f.display, 22, 444, 203, C.navy, 6.2);

  t.spaced("This is to certify that", f.sans, 15, L, 265, C.inkSoft);
  t.fit(c.athleteName, f.serifItalic, 64, L - 2, 333, C.navy, 0, "left", R - L);
  hline(page, L, R, 356, 1.5, C.navy);
  const from = [shown(c.school), shown(c.state)].filter(Boolean).join(", ");
  if (from) t.fit(`of ${from}`, f.sans, 15, L, 384, C.inkSoft, 0, "left", R - L);

  // Four facts in columns, each under a rule (the first in gold).
  const category = [c.ageGroup, c.gender ? GENDER[c.gender] : null].filter(Boolean).join(" ");
  const facts: [string, string | null][] = [
    ["MEDAL", c.position === "participant" ? "Participant" : cap(c.position)],
    ["SPORT", c.game],
    ["CATEGORY", category || null],
    ["EVENT", c.event],
  ];
  const colW = 158;
  const gap = (R - L - colW * 4) / 3;
  facts.forEach(([label, value], i) => {
    const x = L + i * (colW + gap);
    hline(page, x, x + colW, 420, i === 0 ? 3 : 1.5, i === 0 ? C.gold : C.navy);
    t.spaced(label, f.sans, 12, x, 443, C.muted, 1.1);
    t.fit(value || "—", f.display, 22, x, 474, C.navy, 0, "left", colW);
  });

  const at = championship ? ` at the ${championship}` : "";
  const sentence = c.position === "participant" ? `for taking part${at}.` : `for an outstanding performance${at}.`;
  t.fit(sentence, f.sans, 15, L, 517, C.inkSoft, 0, "left", R - L);

  // Footer: signature, date, verify.
  hline(page, L, 568, 714, 1.5, C.navy);
  t.spaced("Authorised signatory, SGFI", f.sans, 13, L, 737, C.muted);
  const dated = c.endDate ?? c.startDate;
  if (dated) t.fit(fmt(dated, { day: "numeric", month: "long", year: "numeric" }), f.sans, 15, 596, 704, C.navy, 0, "left", 136);
  hline(page, 596, 732, 714, 1.5, C.navy);
  t.spaced("Date", f.sans, 13, 596, 737, C.muted);

  t.spaced("SCAN TO VERIFY", f.display, 13, 941, 699, C.navy, 1.6, "right");

  rect(page, 956, 647, 94, 94, C.white);
  page.drawRectangle({ x: X(957), y: Y(740), width: 92 * S, height: 92 * S, borderColor: C.navy, borderWidth: 2 * S });
  const qr = await pdf.embedPng(await QRCode.toBuffer(verifyUrl(c.certificateId), { margin: 0, width: 360, color: { dark: "#0c1f4a", light: "#ffffff" } }));
  page.drawImage(qr, { x: X(963), y: Y(734), width: 80 * S, height: 80 * S });

  return pdf.save();
}

/** Placeholders waiting for SGFI's text ("[SGFI to provide: …]") are left off certificates. */
const shown = (s: string | null) => (s && !/^\s*\[SGFI to provide/i.test(s) ? s : null);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function rect(page: PDFPage, x: number, y: number, w: number, h: number, color: Color) {
  page.drawRectangle({ x: X(x), y: Y(y + h), width: w * S, height: h * S, color });
}
function hline(page: PDFPage, x1: number, x2: number, y: number, thickness: number, color: Color) {
  rect(page, x1, y - thickness / 2, x2 - x1, thickness, color);
}
/** SVG path in design px, filled. */
function path(page: PDFPage, d: string, color: Color) {
  page.drawSvgPath(d, { x: 0, y: H, scale: S, color });
}
function starPath(cx: number, cy: number, outer: number, inner: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join(" L")} Z`;
}

/** Draws text in design px, with letter spacing (tracking) and alignment. */
class Writer {
  private sets = new Map<PDFFont, Set<number>>();
  constructor(private page: PDFPage) {}

  /** Drops characters the font has no glyph for, so other scripts never crash or show boxes. */
  private clean(font: PDFFont, s: string) {
    let set = this.sets.get(font);
    if (!set) this.sets.set(font, (set = new Set(font.getCharacterSet())));
    let out = "";
    for (const ch of s.normalize("NFC")) if (ch === " " || set.has(ch.codePointAt(0)!)) out += ch;
    return out.replace(/\s+/g, " ").trim();
  }

  private width(font: PDFFont, s: string, size: number, tracking: number) {
    return font.widthOfTextAtSize(s, size) + tracking * Math.max(0, [...s].length - 1);
  }

  spaced(s: string, font: PDFFont, size: number, x: number, baseline: number, color: Color, tracking = 0, align: "left" | "center" | "right" = "left") {
    this.draw(this.clean(font, s), font, size, x, baseline, color, tracking, align);
  }

  /** Like `spaced`, shrinking the size until the text fits `maxPx`. */
  fit(s: string, font: PDFFont, size: number, x: number, baseline: number, color: Color, tracking: number, align: "left" | "center" | "right", maxPx: number) {
    const txt = this.clean(font, s);
    let sz = size;
    while (sz > 8 && this.width(font, txt, sz, tracking * (sz / size)) > maxPx) sz -= 0.5;
    this.draw(txt, font, sz, x, baseline, color, tracking * (sz / size), align);
  }

  private draw(s: string, font: PDFFont, size: number, x: number, baseline: number, color: Color, tracking: number, align: "left" | "center" | "right") {
    if (!s) return;
    const w = this.width(font, s, size, tracking);
    let cx = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    if (!tracking) {
      this.page.drawText(s, { x: X(cx), y: Y(baseline), size: size * S, font, color });
      return;
    }
    for (const ch of s) {
      this.page.drawText(ch, { x: X(cx), y: Y(baseline), size: size * S, font, color });
      cx += font.widthOfTextAtSize(ch, size) + tracking;
    }
  }
}
