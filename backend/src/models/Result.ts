import { defineCollection, L, opt } from "./define.js";
import { CERT_ID, PLAYER_ID } from "./Player.js";

/**
 * Championship results. Editors enter them as drafts; publishing is the
 * approval step. Published results feed the Results page, the medal tables on
 * the Rankings page, a championship's own page and the Player Record search
 * (by Player ID, or by Certificate ID for a certificate check).
 */
export const POSITIONS = opt([["gold", "1st — Gold"], ["silver", "2nd — Silver"], ["bronze", "3rd — Bronze"], ["participant", "Participant"]]);

export const Result = defineCollection({
  slug: "results",
  label: "Results",
  singular: "Result",
  group: "Athletes",
  titleField: "athleteName",
  listColumns: ["athleteName", "championship", "game", "event", "position", "status"],
  defaultSort: "-createdAt",
  access: "content",
  drafts: true,
  fields: [
    { name: "championship", label: "Championship", type: "relation", to: "championships", required: true },
    { name: "game", label: "Game", type: "relation", to: "games", required: true },
    { name: "event", label: "Event / category", type: "text", required: true, ...L, maxLength: 120, help: "e.g. Under-14 boys, 100 m" },
    { name: "position", label: "Position", type: "select", required: true, options: POSITIONS },
    { name: "athleteName", label: "Athlete or team", type: "text", required: true, maxLength: 120 },
    { name: "school", label: "School / academy", type: "text", maxLength: 150 },
    { name: "state", label: "State", type: "text", maxLength: 60, help: "Used for the state medal table. Spell it the same way every time." },
    { name: "playerId", label: "Player ID", type: "text", pattern: PLAYER_ID.source, help: "Links the result to the player's record (SGFI-RJ-2026-000123)." },
    { name: "certificateId", label: "Certificate ID", type: "text", unique: true, pattern: CERT_ID.source, help: "Printed on the certificate (CERT-2026-000123); anyone can verify it on the Player Record page." },
  ],
});
