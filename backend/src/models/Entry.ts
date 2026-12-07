import { defineCollection, opt } from "./define.js";
import { PLAYER_ID } from "./Player.js";

/**
 * Championship entries. Families enter on the championship page with the
 * athlete's Player ID and date of birth (POST /api/entries); staff can also
 * add entries here. Admin-only: the site shows confirmed entries as the
 * participant list, with names only for players listed on the Players page.
 * No payment is taken online.
 */
export const ENTRY_STATUS = opt([["pending", "Pending"], ["confirmed", "Confirmed"], ["declined", "Declined"], ["withdrawn", "Withdrawn"]]);

export const Entry = defineCollection(
  {
    slug: "entries",
    label: "Entries",
    singular: "Entry",
    group: "Athletes",
    titleField: "name",
    listColumns: ["name", "reference", "championship", "category", "status", "createdAt"],
    defaultSort: "-createdAt",
    access: "admin",
    private: true,
    publicView: true,
    fields: [
      { name: "status", label: "Status", type: "select", required: true, default: "pending", options: ENTRY_STATUS, help: "Confirmed entries appear in the championship's participant list." },
      { name: "notes", label: "Staff notes", type: "textarea", maxLength: 2000, help: "Only staff see this." },
      { name: "reference", label: "Reference", type: "text", readOnly: true, help: "Quoted to the family after they enter." },
      { name: "championship", label: "Championship", type: "relation", to: "championships", required: true },
      { name: "category", label: "Category", type: "text", required: true, maxLength: 60, help: "As named on the championship, e.g. Under-14 Boys." },
      { name: "playerId", label: "Player ID", type: "text", required: true, pattern: PLAYER_ID.source },
      { name: "name", label: "Athlete", type: "text", required: true, maxLength: 100 },
      { name: "school", label: "School / academy", type: "text", maxLength: 150 },
      { name: "state", label: "State", type: "text", maxLength: 60 },
      { name: "phone", label: "Contact mobile", type: "text", pattern: "^[6-9]\\d{9}$", help: "10-digit mobile number." },
      { name: "email", label: "Contact email", type: "email", maxLength: 120 },
    ],
  },
  {
    /** The championship category entered (its subdocument id); `category` keeps its name. */
    categoryId: { type: String, default: null },
  },
);
