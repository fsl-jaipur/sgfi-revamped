import { defineCollection } from "./define.js";
import { GENDERS } from "./Registration.js";

/**
 * Registered athletes with an SGFI Player ID. Admin-only and never in the
 * generic public API: the site reads them through public.routes.ts
 * (GET /api/public/players — only those marked "show on website" — and
 * GET /api/public/verify/:id), which return name, school, state and sport only.
 * Date of birth and gender never leave the server: they check championship
 * entries (the family confirms the date of birth; categories have age and gender rules).
 * A player is created automatically when a registration is set to Registered
 * (services/hooks.ts), or by hand, with the Player ID left empty to issue the next one.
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
    {
      name: "playerId",
      label: "Player ID",
      type: "text",
      unique: true,
      pattern: PLAYER_ID.source,
      help: "Leave empty and the next ID is issued on save (SGFI-RJ-2026-000123: state code, year, number). Type one only for a player who already has an ID.",
    },
    { name: "name", label: "Name", type: "text", required: true, maxLength: 100 },
    { name: "school", label: "School / academy", type: "text", maxLength: 150 },
    { name: "state", label: "State", type: "text", maxLength: 60 },
    { name: "district", label: "District", type: "text", maxLength: 60 },
    { name: "dob", label: "Date of birth", type: "date", help: "Never shown on the website. Families confirm it when they enter a championship." },
    { name: "gender", label: "Gender", type: "select", options: GENDERS, help: "Never shown on the website. Checked against a category's gender." },
    { name: "sport", label: "Main sport", type: "relation", to: "games" },
    {
      name: "showOnWebsite",
      label: "Show on the Players page",
      type: "checkbox",
      default: false,
      help: "Only with the parent's or guardian's consent. The Player Record search finds the player by ID either way.",
    },
    { name: "registration", label: "Registration reference", type: "text", maxLength: 20, help: "REG-… if they registered on the website (filled in when a registration is approved)." },
  ],
});
