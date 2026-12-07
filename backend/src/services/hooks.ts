import type { AuthUser } from "../middleware/auth.js";
import { Player } from "../models/Player.js";
import { Registration } from "../models/Registration.js";
import { Result } from "../models/Result.js";
import { audit } from "./audit.js";
import { newCertificateId, newPlayerId } from "./ids.js";

// What happens around an admin save for a few collections. The generic
// controller (collection.controller.ts) calls `before` with the validated data
// and `after` with the saved document; `after` may return a note for the admin.

type Doc = Record<string, any>;
export type SaveContext = { existing: Doc | null; user?: AuthUser };
type Hooks = {
  before?: (data: Doc, ctx: SaveContext) => Promise<void>;
  after?: (doc: Doc, ctx: SaveContext) => Promise<string | undefined>;
};

const playerIdTaken = async (id: string) => Boolean(await Player.exists({ playerId: id }));
const certificateTaken = async (id: string) => Boolean(await Result.exists({ certificateId: id }));

export const hooks: Record<string, Hooks> = {
  // Player ID left empty: keep the one already issued, or issue the next.
  players: {
    async before(data, { existing }) {
      if (!data.playerId) data.playerId = existing?.playerId ?? (await newPlayerId(data.state, playerIdTaken));
    },
  },

  // Certificates are issued with publication and never change afterwards.
  results: {
    async before(data, { existing }) {
      if (!data.certificateId) data.certificateId = existing?.certificateId ?? undefined;
      if (!data.certificateId && data.status === "published") data.certificateId = await newCertificateId(certificateTaken);
    },
  },

  // Approving a registration creates the player and issues their Player ID.
  registrations: {
    async after(doc, { user }) {
      if (doc.status !== "registered" || doc.playerId) return;
      const player = await Player.create({
        playerId: await newPlayerId(doc.state, playerIdTaken),
        name: doc.fullName,
        school: doc.school,
        state: doc.state,
        district: doc.district,
        dob: doc.dob,
        gender: doc.gender,
        sport: doc.sport,
        registration: doc.reference,
        showOnWebsite: false,
      });
      // Only the first save to get here links its player (two admins saving at once).
      const linked = await Registration.updateOne({ _id: doc._id, playerId: { $in: [null, ""] } }, { $set: { playerId: player.playerId } });
      if (!linked.modifiedCount) {
        await Player.deleteOne({ _id: player._id });
        return;
      }
      await audit(user, "create", "players", String(player._id), player.name);
      return `Player created with ID ${player.playerId}. Tick "Show on the Players page" on the player only with the family's consent.`;
    },
  },
};
