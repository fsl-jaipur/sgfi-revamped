// Copies the images the old site served from studentgames.ind.in/assets/images
// into public/images, so nothing is loaded from the old host any more.
//
//   node scripts/fetch-legacy-images.mjs              download what is missing
//   node scripts/fetch-legacy-images.mjs --from DIR   copy from a local backup of
//                                                     the old site's assets/images
//   node scripts/fetch-legacy-images.mjs --placeholders
//                                                     write a labelled placeholder
//                                                     for every file still missing
//
// Placeholders are plain navy images reading "[SGFI to provide: …]" so a missing
// photo is obvious on the page and never mistaken for real content.
import { copyFile, mkdir, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
const ORIGIN = "https://studentgames.ind.in/assets/images";

/** [path on the old site (under assets/images), path under public/images, w, h, label] */
const files = [
  ["main.logo.png", "logo.png", 256, 256, "SGFI logo"],
  ["basketball.jpeg", "hero-basketball.jpeg", 1920, 1080, "homepage hero photo"],
  ["crick.jpeg", "cricket.jpeg", 1200, 900, "about-section photo"],
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => [`img${i}.jpg`, `gallery/img${i}.jpg`, 1200, 900, `gallery photo ${i}`]),
  ...["swimming", "tennis", "wrestling", "yoga", "basketball", "carrom", "chess", "cricket", "handball", "badminton", "baseball-ball", "skateboard"].map(
    (s) => [`sports icons/${s}.png`, `sports/${s}.png`, 128, 128, `${s} icon`],
  ),
  ...["Sunil Chaudhary", "Gulab Singh", "Jitendra Singh"].map((n) => [
    `${n}.jpg`,
    `leaders/${n.toLowerCase().replace(/\s+/g, "-")}.jpg`,
    960,
    1120,
    `portrait of ${n}`,
  ]),
];

const args = process.argv.slice(2);
const fromDir = args.includes("--from") ? args[args.indexOf("--from") + 1] : null;
const placeholders = args.includes("--placeholders");

const exists = (p) => stat(p).then(() => true, () => false);

function placeholderSvg(w, h, label) {
  // Small label at the right edge, half-way down: it survives object-cover crops
  // and stays clear of text laid over the left of a hero.
  const size = Math.max(9, Math.round(Math.min(w, h) / 26));
  const pad = Math.round(size * 1.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="100%" height="100%" fill="#112a54"/>
  <text x="${w - pad}" y="${Math.round(h / 2)}" fill="#e2c98a" font-family="Arial, Helvetica, sans-serif" font-size="${size}" text-anchor="end">[SGFI to provide: ${label}]</text>
</svg>`;
}

let missing = 0;
for (const [remote, local, w, h, label] of files) {
  const dest = join(root, local);
  if (await exists(dest)) continue;
  await mkdir(dirname(dest), { recursive: true });

  if (fromDir && (await exists(join(fromDir, remote)))) {
    await copyFile(join(fromDir, remote), dest);
    console.log(`copied  ${local}`);
    continue;
  }
  if (!fromDir && !placeholders) {
    try {
      const res = await fetch(`${ORIGIN}/${remote.split("/").map(encodeURIComponent).join("/")}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
      console.log(`fetched ${local}`);
      continue;
    } catch (e) {
      console.warn(`failed  ${local}: ${e.cause?.code ?? e.message}`);
    }
  }
  if (placeholders) {
    const sharp = (await import("sharp")).default;
    const img = sharp(Buffer.from(placeholderSvg(w, h, label)));
    await (local.endsWith(".png") ? img.png() : img.jpeg({ quality: 70 })).toFile(dest);
    console.log(`placeholder ${local}`);
    continue;
  }
  missing++;
}
if (missing) console.log(`\n${missing} image(s) still missing. Re-run with --from <dir> or --placeholders.`);
