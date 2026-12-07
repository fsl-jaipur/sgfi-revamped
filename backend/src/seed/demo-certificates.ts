// Demo data for trying out certificates locally: three demo players and their
// published results in the first championship, each with a Certificate ID.
//   npm run seed:demo            create them (skipped if they already exist)
//   npm run seed:demo -- --remove   delete them again
// Uses DATABASE_URI (from .env or the environment). Everything it creates is
// named "Demo …" and the players carry the registration reference DEMO, so it
// is never mistaken for real records. Don't run it against production.
import { env } from "../config/env.js";
import { connectDb, disconnectDb } from "../db/connect.js";
import { Championship } from "../models/Championship.js";
import { Game } from "../models/Game.js";
import { Player } from "../models/Player.js";
import { Result } from "../models/Result.js";
import { newCertificateId, newPlayerId } from "../services/ids.js";

const MARK = "DEMO";

const PLAYERS = [
  { name: "Demo Athlete One", school: "Demo Public School", state: "Rajasthan", district: "Jaipur", dob: "2012-05-14", gender: "female" },
  { name: "Demo Athlete Two", school: "Demo Model School", state: "Telangana", district: "Hyderabad", dob: "2011-09-02", gender: "male" },
  { name: "Demo Athlete Three", school: "Demo Vidyalaya", state: "Madhya Pradesh", district: "Bhopal", dob: "2013-01-20", gender: "female" },
] as const;

const RESULTS = [
  { player: 0, game: "kabaddi", event: { en: "Raid", hi: "रेड" }, ageGroup: "Under-14", gender: "girls", position: "gold" },
  { player: 1, game: "athletics", event: { en: "100 m", hi: "100 मीटर" }, ageGroup: "Under-17", gender: "boys", position: "silver" },
  { player: 2, game: "chess", event: { en: "Singles", hi: "एकल" }, ageGroup: "Under-14", gender: "girls", position: "bronze" },
  { player: 0, game: "athletics", event: { en: "Long jump", hi: "लंबी कूद" }, ageGroup: "Under-14", gender: "girls", position: "participant" },
] as const;

const playerIdTaken = async (id: string) => Boolean(await Player.exists({ playerId: id }));
const certificateTaken = async (id: string) => Boolean(await Result.exists({ certificateId: id }));

async function demoPlayerIds() {
  return (await Player.find({ registration: MARK }).select("playerId").lean()).map((p) => p.playerId as string);
}

async function remove() {
  const ids = await demoPlayerIds();
  const results = await Result.deleteMany({ playerId: { $in: ids } });
  const players = await Player.deleteMany({ registration: MARK });
  console.log(`[demo] removed ${players.deletedCount} demo players and ${results.deletedCount} demo results`);
}

async function create() {
  const existing = await demoPlayerIds();
  if (existing.length) {
    console.log("[demo] demo data already exists (run with -- --remove first to recreate it)");
    return;
  }
  const championship = (await Championship.findOne({ slug: "spl" }).lean()) ?? (await Championship.findOne().lean());
  if (!championship) throw new Error("No championship in this database. Run npm run seed first.");

  const players = [];
  for (const p of PLAYERS) {
    players.push(
      await Player.create({ ...p, dob: new Date(p.dob), playerId: await newPlayerId(p.state, playerIdTaken), registration: MARK, showOnWebsite: false }),
    );
  }
  for (const r of RESULTS) {
    const game = (await Game.findOne({ slug: r.game }).lean()) ?? (await Game.findOne().lean());
    const player = players[r.player];
    await Result.create({
      championship: championship._id,
      game: game?._id,
      event: r.event,
      ageGroup: r.ageGroup,
      gender: r.gender,
      position: r.position,
      athleteName: player.name,
      school: player.school,
      state: player.state,
      playerId: player.playerId,
      certificateId: await newCertificateId(certificateTaken),
      status: "published",
    });
  }
}

async function refreshSite() {
  if (!env.revalidateSecret) return;
  try {
    const res = await fetch(`${env.frontendUrl}/api/revalidate`, { method: "POST", headers: { "x-revalidate-secret": env.revalidateSecret } });
    console.log(res.ok ? "[demo] site refreshed" : `[demo] site answered ${res.status}`);
  } catch {
    console.log(`[demo] site not running at ${env.frontendUrl}; it shows the demo results after its next start`);
  }
}

async function main() {
  const conn = await connectDb();
  console.log(`[demo] database ${conn.name}`);
  if (process.argv.includes("--remove")) await remove();
  else await create();

  const ids = await demoPlayerIds();
  const results = await Result.find({ playerId: { $in: ids } }).select("athleteName position certificateId playerId").sort({ certificateId: 1 }).lean();
  for (const r of results) {
    console.log(`  ${r.certificateId}  ${String(r.position).padEnd(11)} ${r.athleteName} (${r.playerId})`);
    console.log(`    PDF:    ${env.siteUrl}/backend/api/public/certificates/${r.certificateId}.pdf`);
    console.log(`    Verify: ${env.siteUrl}/en/verify/?id=${r.certificateId}`);
  }
  await refreshSite();
}

main()
  .catch((err) => {
    console.error("[demo]", err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDb());
