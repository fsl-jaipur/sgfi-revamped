import fs from "node:fs/promises";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import { env } from "../config/env.js";

// SGFI certificate as a one-page A4 landscape PDF, drawn on request from a
// published result, so it always matches the record. The QR code opens the
// site's Player Record page with the Certificate ID filled in.
// Text uses the PDF standard fonts (Latin script); enter names in English.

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

// Design tokens from the site (frontend/src/app/globals.css).
const NAVY = rgb(0x0a / 255, 0x1d / 255, 0x3d / 255);
const ROYAL = rgb(0x1a / 255, 0x46 / 255, 0xb8 / 255);
const GOLD = rgb(0xc3 / 255, 0x9b / 255, 0x3f / 255);
const INK = rgb(0x0e / 255, 0x1a / 255, 0x2e / 255);
const MUTED = rgb(0x5b / 255, 0x68 / 255, 0x80 / 255);

const MEDAL: Record<CertificateData["position"], string> = {
  gold: "won the GOLD medal",
  silver: "won the SILVER medal",
  bronze: "won the BRONZE medal",
  participant: "took part",
};
const GENDER: Record<string, string> = { boys: "Boys", girls: "Girls", mixed: "Mixed" };

const logoFile = new URL("../../assets/logo.png", import.meta.url);
let logoBytes: Promise<Buffer> | null = null;

/** Verification page for a certificate (what the QR code opens). */
export const verifyUrl = (certificateId: string) => `${env.siteUrl}/en/verify/?id=${encodeURIComponent(certificateId)}`;

function dates(start: Date | null, end: Date | null) {
  const f = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
  if (!start) return "";
  if (!end || f(start, { dateStyle: "long" }) === f(end, { dateStyle: "long" })) return f(start, { day: "numeric", month: "long", year: "numeric" });
  if (f(start, { month: "long", year: "numeric" }) === f(end, { month: "long", year: "numeric" })) {
    return `${f(start, { day: "numeric" })}–${f(end, { day: "numeric", month: "long", year: "numeric" })}`;
  }
  return `${f(start, { day: "numeric", month: "long" })} – ${f(end, { day: "numeric", month: "long", year: "numeric" })}`;
}

export async function certificatePdf(c: CertificateData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`SGFI certificate ${c.certificateId}`);
  pdf.setAuthor("Student Games Federation of India");
  pdf.setSubject(`${c.athleteName}, ${c.championship ?? ""}`);
  const page = pdf.addPage([842, 595]);
  const { width, height } = page.getSize();
  const fonts = {
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    serif: await pdf.embedFont(StandardFonts.TimesRomanBoldItalic),
  };

  // Frame: navy outer border, thin gold inner rule.
  page.drawRectangle({ x: 18, y: 18, width: width - 36, height: height - 36, borderColor: NAVY, borderWidth: 6 });
  page.drawRectangle({ x: 32, y: 32, width: width - 64, height: height - 64, borderColor: GOLD, borderWidth: 1.2 });

  const logo = await pdf.embedPng(await (logoBytes ??= fs.readFile(logoFile)));
  page.drawImage(logo, { x: width / 2 - 42, y: height - 150, width: 84, height: 84 });

  // Body, top to bottom; each line's gap leaves room for the next.
  const body = width - 160;
  let y = height - 178;
  centre(page, "STUDENT GAMES FEDERATION OF INDIA", fonts.bold, 14, y, NAVY);
  centre(page, c.position === "participant" ? "Certificate of Participation" : "Certificate of Merit", fonts.serif, 36, (y -= 48), ROYAL);
  centre(page, "This is to certify that", fonts.regular, 13, (y -= 38), MUTED);
  centre(page, c.athleteName, fonts.bold, 30, (y -= 48), INK, body);
  page.drawLine({ start: { x: width / 2 - 170, y: y - 10 }, end: { x: width / 2 + 170, y: y - 10 }, thickness: 0.8, color: GOLD });
  const from = [shown(c.school), shown(c.state)].filter(Boolean).join(", ");
  if (from) centre(page, `of ${from}`, fonts.regular, 13, (y -= 38), INK, body);
  const category = [c.ageGroup, c.gender ? GENDER[c.gender] : null].filter(Boolean).join(" ");
  const what = [c.game, category, c.event].filter(Boolean).join(" · ");
  centre(page, `${MEDAL[c.position]}${what ? ` in ${what}` : ""}`, fonts.bold, 16, (y -= from ? 34 : 40), NAVY, body);
  if (shown(c.championship)) centre(page, `at the ${c.championship}`, fonts.regular, 14, (y -= 28), INK, body);
  const when = [shown(c.venue), dates(c.startDate, c.endDate)].filter(Boolean).join(", ");
  if (when) centre(page, when, fonts.regular, 12, (y -= 24), MUTED, body);

  // Footer: IDs on the left, signature in the middle, QR on the right.
  const qr = await pdf.embedPng(await QRCode.toBuffer(verifyUrl(c.certificateId), { margin: 1, width: 360, color: { dark: "#0a1d3d", light: "#ffffff" } }));
  page.drawImage(qr, { x: width - 150, y: 56, width: 92, height: 92 });
  text(page, "Scan to verify", fonts.regular, 8.5, width - 150, 46, MUTED);

  text(page, "Certificate ID", fonts.regular, 9, 64, 112, MUTED);
  text(page, c.certificateId, fonts.bold, 12, 64, 97, INK);
  if (c.playerId) {
    text(page, "Player ID", fonts.regular, 9, 64, 78, MUTED);
    text(page, c.playerId, fonts.bold, 12, 64, 63, INK);
  }
  text(page, `Verify at ${env.siteUrl.replace(/^https?:\/\//, "")}/verify`, fonts.regular, 8.5, 64, 46, MUTED);

  page.drawLine({ start: { x: width / 2 - 100, y: 80 }, end: { x: width / 2 + 100, y: 80 }, thickness: 0.8, color: INK });
  centre(page, "Authorised signatory, SGFI", fonts.regular, 10, 64, MUTED);

  return pdf.save();
}

/** Placeholders waiting for SGFI's text ("[SGFI to provide: …]") are left off certificates. */
const shown = (s: string | null) => (s && !/^\s*\[SGFI to provide/i.test(s) ? s : null);

/** Characters the standard fonts can't draw (other scripts) are dropped, never crash the PDF. */
function safe(font: PDFFont, s: string) {
  let out = "";
  for (const ch of s.normalize("NFC")) {
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      /* not in WinAnsi */
    }
  }
  return out.replace(/\s+/g, " ").trim();
}

function text(page: PDFPage, s: string, font: PDFFont, size: number, x: number, y: number, color = INK) {
  page.drawText(safe(font, s), { x, y, size, font, color });
}

/** Centred line on baseline `y`, shrunk to fit `maxWidth`. */
function centre(page: PDFPage, s: string, font: PDFFont, size: number, y: number, color = INK, maxWidth = page.getWidth() - 120) {
  const t = safe(font, s);
  let sz = size;
  while (sz > 8 && font.widthOfTextAtSize(t, sz) > maxWidth) sz -= 0.5;
  page.drawText(t, { x: (page.getWidth() - font.widthOfTextAtSize(t, sz)) / 2, y, size: sz, font, color });
}
