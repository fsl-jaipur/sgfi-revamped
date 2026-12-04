import { defineCollection } from "./define.js";

/**
 * Registered athletes with an SGFI Player ID. Admin-only and never in the
 * generic public API: the site reads them through public.routes.ts
 * (GET /api/public/players — only those marked "show on website" — and
 * GET /api/public/verify/:id), which return name, school, state and sport only.
 */
/** SGFI-RJ-2026-000123: state code, year, six-digit number. */
export const PLAYER_ID = /^SGFI-[A-Z]{2}-\d{4}-\d{6}$/;
/** CERT-2026-000123: year, six-digit number. */
export const CERT_ID = /^CERT-\d{4}-\d{6}$/;

export const Player = defineCollection({
  slug: "players",
  label: "Players",
  singular: "Player",
  group: "Athletes",
  titleField: "name",
  listColumns: ["name", "playerId", "state", "sport", "showOnWebsite"],
  defaultSort: "name",
  access: "admin",
  private: true,
  publicView: true,
  fields: [
    { name: "playerId", label: "Player ID", type: "text", required: true, unique: true, pattern: PLAYER_ID.source, help: "Format SGFI-RJ-2026-000123: state code, year, six-digit number." },
    { name: "name", label: "Name", type: "text", required: true, maxLength: 100 },
    { name: "school", label: "School / academy", type: "text", maxLength: 150 },
    { name: "state", label: "State", type: "text", maxLength: 60 },
    { name: "district", label: "District", type: "text", maxLength: 60 },
    { name: "sport", label: "Main sport", type: "relation", to: "games" },
    {
      name: "showOnWebsite",
      label: "Show on the Players page",
      type: "checkbox",
      default: false,
      help: "Only with the parent's or guardian's consent. The Player Record search finds the player by ID either way.",
    },
    { name: "registration", label: "Registration reference", type: "text", maxLength: 20, help: "REG-… if they registered on the website." },
  ],
});
