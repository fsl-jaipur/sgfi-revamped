import { defineCollection, L, opt } from "./define.js";
import { CERT_ID, PLAYER_ID } from "./Player.js";

/**
 * Championship results. Editors enter them as drafts; publishing is the
 * approval step. Published results feed the Results page, the medal tables on
 * the Rankings page, a championship's own page and the Player Record search
 * (by Player ID, or by Certificate ID for a certificate check).
 * Publishing a result issues its Certificate ID (services/hooks.ts); the
 * certificate PDF is generated on request (services/certificate.ts).
 */
export const RESULT_GENDERS = opt([["boys", "Boys"], ["girls", "Girls"], ["mixed", "Mixed / open"]]);
export const POSITIONS = opt([["gold", "1st — Gold"], ["silver", "2nd — Silver"], ["bronze", "3rd — Bronze"], ["participant", "Participant"]]);

export const Result = defineCollection({
  slug: "results",
  label: "Results",
  singular: "Result",
  group: "Athletes",
  titleField: "athleteName",
  listColumns: ["athleteName", "championship", "game", "event", "ageGroup", "position", "status"],
  defaultSort: "-createdAt",
  access: "content",
  drafts: true,
  fields: [
    { name: "championship", label: "Championship", type: "relation", to: "championships", required: true },
    { name: "game", label: "Game", type: "relation", to: "games", required: true },
    { name: "event", label: "Event", type: "text", required: true, ...L, maxLength: 120, help: "e.g. 100 m, singles, team" },
    { name: "ageGroup", label: "Age group", type: "text", maxLength: 30, help: "e.g. Under-14. Spell it the same way every time: the Rankings page filters by it." },
    { name: "gender", label: "Gender", type: "select", options: RESULT_GENDERS },
    { name: "position", label: "Position", type: "select", required: true, options: POSITIONS },
    { name: "athleteName", label: "Athlete or team", type: "text", required: true, maxLength: 120 },
    { name: "school", label: "School / academy", type: "text", maxLength: 150 },
    { name: "state", label: "State", type: "text", maxLength: 60, help: "Used for the state medal table. Spell it the same way every time." },
    { name: "playerId", label: "Player ID", type: "text", pattern: PLAYER_ID.source, help: "Links the result to the player's record (SGFI-RJ-2026-000123)." },
    {
      name: "certificateId",
      label: "Certificate ID",
      type: "text",
      unique: true,
      pattern: CERT_ID.source,
      help: "Issued when the result is published (CERT-2026-000123). Type one only for a certificate SGFI issued before. Anyone can verify it on the Player Record page.",
    },
  ],
});
