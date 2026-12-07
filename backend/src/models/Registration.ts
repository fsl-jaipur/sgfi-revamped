import { defineCollection, opt } from "./define.js";

/**
 * Athlete registrations sent from the site's Register page (POST /api/registrations).
 * Personal data of minors: admin-only, never in the public API, no Aadhaar.
 * The optional photo is a private file (services/storage.ts savePrivate).
 * Setting the status to Registered creates the Player and issues the Player ID
 * (services/hooks.ts); the ID is then shown here.
 */
export const GENDERS = opt([["male", "Male"], ["female", "Female"], ["other", "Other"]]);
export const BOARDS = opt([["cbse", "CBSE"], ["icse", "ICSE"], ["state", "State Board"], ["other", "Other"]]);

export const Registration = defineCollection(
  {
    slug: "registrations",
    label: "Registrations",
    singular: "Registration",
    group: "Athletes",
    titleField: "fullName",
    listColumns: ["fullName", "reference", "createdAt", "sport", "state", "status", "playerId"],
    defaultSort: "-createdAt",
    access: "admin",
    private: true,
    noCreate: true,
    privatePhoto: true,
    fields: [
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        default: "new",
        options: opt([["new", "New"], ["contacted", "Contacted"], ["registered", "Registered"], ["declined", "Declined"]]),
        help: "Registered creates the player and issues their SGFI Player ID.",
      },
      { name: "playerId", label: "Player ID", type: "text", readOnly: true, help: "Issued when the status is set to Registered." },
      { name: "notes", label: "Staff notes", type: "textarea", maxLength: 2000, help: "Only staff see this." },
      { name: "reference", label: "Reference", type: "text", readOnly: true, help: "Quoted to the family after they submit." },
      { name: "fullName", label: "Full name", type: "text", required: true, maxLength: 100 },
      { name: "dob", label: "Date of birth", type: "date", required: true },
      { name: "gender", label: "Gender", type: "select", required: true, options: GENDERS },
      { name: "school", label: "School / academy", type: "text", required: true, maxLength: 150 },
      { name: "board", label: "Education board", type: "select", options: BOARDS },
      { name: "sport", label: "Sport", type: "relation", to: "games", required: true },
      { name: "state", label: "State", type: "text", required: true, maxLength: 60 },
      { name: "district", label: "District", type: "text", required: true, maxLength: 60 },
      { name: "guardianName", label: "Parent / guardian name", type: "text", required: true, maxLength: 100 },
      { name: "guardianPhone", label: "Parent / guardian mobile", type: "text", required: true, pattern: "^[6-9]\\d{9}$", help: "10-digit mobile number." },
      { name: "email", label: "Email address", type: "email", maxLength: 120 },
    ],
  },
  {
    /** Private photo: "local:…" or "cloudinary:…" (see storage.ts), and its type. */
    photoId: { type: String, default: null },
    photoType: { type: String, default: null },
  },
);
