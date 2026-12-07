import mongoose, { Schema } from "mongoose";

// Numbers the backend issues: Player IDs (SGFI-RJ-2026-000123) and
// Certificate IDs (CERT-2026-000123). Each kind and year has its own counter,
// incremented atomically, so two approvals at the same moment never share a number.

const Counter =
  (mongoose.models.counters as mongoose.Model<{ _id: string; seq: number }>) ??
  mongoose.model<{ _id: string; seq: number }>("counters", new Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false }), "counters");

async function next(key: string): Promise<number> {
  const doc = await Counter.findOneAndUpdate({ _id: key }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" }).lean();
  return doc!.seq;
}

/** State and union territory codes (as on vehicle registrations), keyed by the names the site uses. */
export const STATE_CODES: Record<string, string> = {
  "Andhra Pradesh": "AP", "Arunachal Pradesh": "AR", Assam: "AS", Bihar: "BR", Chhattisgarh: "CG", Goa: "GA",
  Gujarat: "GJ", Haryana: "HR", "Himachal Pradesh": "HP", Jharkhand: "JH", Karnataka: "KA", Kerala: "KL",
  "Madhya Pradesh": "MP", Maharashtra: "MH", Manipur: "MN", Meghalaya: "ML", Mizoram: "MZ", Nagaland: "NL",
  Odisha: "OD", Punjab: "PB", Rajasthan: "RJ", Sikkim: "SK", "Tamil Nadu": "TN", Telangana: "TG", Tripura: "TR",
  "Uttar Pradesh": "UP", Uttarakhand: "UK", "West Bengal": "WB", "Andaman and Nicobar Islands": "AN",
  Chandigarh: "CH", "Dadra and Nagar Haveli and Daman and Diu": "DD", Delhi: "DL", "Jammu and Kashmir": "JK",
  Ladakh: "LA", Lakshadweep: "LD", Puducherry: "PY",
};

const byLowerName = new Map(Object.entries(STATE_CODES).map(([k, v]) => [k.toLowerCase(), v]));
/** Two-letter code for a state name; "IN" when the state isn't recognised. */
export const stateCode = (state: unknown) => byLowerName.get(String(state ?? "").trim().toLowerCase()) ?? "IN";

/**
 * Next free ID of the form `<prefix><year>-<6 digits>`. `taken` checks the
 * collection, so numbers typed in by hand earlier are skipped, not duplicated.
 */
async function issue(counter: string, prefix: string, year: number, taken: (id: string) => Promise<boolean>) {
  for (;;) {
    const id = `${prefix}${year}-${String(await next(`${counter}-${year}`)).padStart(6, "0")}`;
    if (!(await taken(id))) return id;
  }
}

/** SGFI-RJ-2026-000123 for a player from Rajasthan, issued in 2026. */
export function newPlayerId(state: unknown, taken: (id: string) => Promise<boolean>, year = new Date().getFullYear()) {
  return issue("player", `SGFI-${stateCode(state)}-`, year, taken);
}

/** CERT-2026-000123. */
export function newCertificateId(taken: (id: string) => Promise<boolean>, year = new Date().getFullYear()) {
  return issue("certificate", "CERT-", year, taken);
}

/** Short reference shown to families (REG-1A42A6, ENT-…): the last six characters of the record id. */
export const referenceOf = (prefix: string, id: unknown) => `${prefix}-${String(id).slice(-6).toUpperCase()}`;
