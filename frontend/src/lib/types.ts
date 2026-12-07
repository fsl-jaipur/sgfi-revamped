// Shapes of the backend's public API (GET /api/public/...), one language per
// request. Linked documents and uploads arrive resolved. Kept in step with the
// models in backend/src/models.

export type Media = {
  id: string;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  filename: string;
  filesize: number | null;
  mimeType: string | null;
  /** Photographer and licence, for photos that are not SGFI's own. */
  credit?: string | null;
  creditUrl?: string | null;
};

export type CmsFile = { id: string; url: string; title: string; filename: string; filesize: number | null; mimeType: string | null };

type Doc = { id: string; createdAt: string; updatedAt: string };

export type News = Doc & {
  title: string;
  slug: string;
  date: string;
  category: "announcement" | "championship" | "achievement" | "press";
  cover: Media | null;
  excerpt: string | null;
  body: string | null;
  featured: boolean;
};

export type Page = Doc & { title: string; slug: string; intro: string | null; body: string | null; metaDescription: string | null };

export type Game = Doc & {
  name: string;
  slug: string;
  pillar: "athletics" | "team" | "combat" | "mind" | "traditional";
  symbol: string | null;
  icon: Media | null;
  description: string | null;
  categories: { id: string; label: string }[];
  rules: CmsFile | null;
  featured: boolean;
  order: number;
};

export type Championship = Doc & {
  name: string;
  slug: string;
  sport: Game | null;
  level: "district" | "state" | "zonal" | "national";
  startDate: string | null;
  endDate: string | null;
  status: "upcoming" | "ongoing" | "completed";
  venue: string | null;
  summary: string | null;
  body: string | null;
  cover: Media | null;
  prospectus: CmsFile | null;
  /** Format cards (group stage, playoffs, final…). */
  stages: { id: string; label: string | null; title: string; body: string | null }[];
  /** Groups athletes enter; `bornOnOrAfter` is the age limit. */
  categories: ChampionshipCategory[];
  /** Online entries: shown until the end of `entryDeadline` (India time). */
  entriesOpen: boolean;
  entryDeadline: string | null;
  schedule: { id: string; date: string; time: string | null; title: string; venue: string | null }[];
};

export type ChampionshipCategory = { id: string; name: string; gender: "boys" | "girls" | "open"; bornOnOrAfter: string | null };

/** Confirmed entries per category; names only for players listed on the site. */
export type Participants = { categories: { id: string; name: string; total: number; athletes: { name: string; school: string | null; state: string | null }[] }[] };

// ── Athlete records ────────────────────────────────────────────────────────
export type Position = "gold" | "silver" | "bronze" | "participant";
export type ResultGender = "boys" | "girls" | "mixed";

/** A published result (GET /api/public/results), championship and game resolved. */
export type Result = Doc & {
  championship: Championship | null;
  game: Game | null;
  event: string;
  ageGroup: string | null;
  gender: ResultGender | null;
  position: Position;
  athleteName: string;
  school: string | null;
  state: string | null;
  playerId: string | null;
  certificateId: string | null;
};

type Ref = { name: string | null; slug: string };

/** A result as the records API returns it (Players, Player Record). */
export type RecordResult = {
  id: string;
  championship: (Ref & { startDate: string | null; endDate: string | null; level: string | null; venue: string | null }) | null;
  game: Ref | null;
  event: string | null;
  ageGroup: string | null;
  gender: ResultGender | null;
  position: Position;
  athleteName: string;
  school: string | null;
  state: string | null;
  playerId: string | null;
  certificateId: string | null;
};

/** Public part of a player: never contact details or date of birth. */
export type PublicPlayer = { playerId: string; name: string; school: string | null; state: string | null; sport: Ref | null };

export type MedalRow = { name: string; gold: number; silver: number; bronze: number; total: number };
export type AthleteRow = MedalRow & { playerId: string | null; state: string | null };
export type RankingFilters = { games: { slug: string; name: string | null }[]; ageGroups: string[]; genders: ResultGender[]; levels: Championship["level"][] };
export type Rankings = { states: MedalRow[]; schools: MedalRow[]; athletes: AthleteRow[]; filters: RankingFilters };

export type VerifyHit =
  | { kind: "player"; player: PublicPlayer; results: RecordResult[] }
  | { kind: "certificate"; result: RecordResult };

export type GalleryAlbum = Doc & {
  title: string;
  slug: string;
  year: number | null;
  championship: Championship | null;
  event: string | null;
  images: { id: string; image: Media | null; caption: string | null }[];
};

export type Video = Doc & { title: string; youtubeUrl: string; year: number | null; championship: Championship | null };
export type Download = Doc & { title: string; file: CmsFile | null; category: "rules" | "prospectus" | "forms"; year: number };
export type Testimonial = Doc & { name: string; place: string | null; sport: Game | null; stars: number; text: string; order: number };
export type Leadership = Doc & { name: string; role: string; photo: Media | null; quote: string | null; order: number; committee: boolean };

export type StateAssociation = Doc & {
  state: string;
  region: string;
  unitName: string;
  affiliationNumber: string | null;
  head: string | null;
  phone: string | null;
  email: string | null;
  active: boolean;
};

export type DistrictAssociation = Doc & { district: string; state: StateAssociation | null; head: string | null; phone: string | null; email: string | null };

export type CoachesOfficial = Doc & {
  name: string;
  role: "coach" | "referee" | "judge" | "technical";
  sport: Game | null;
  state: string | null;
  photo: Media | null;
};

export type Homepage = {
  heroImage: Media | null;
  aboutImage: Media | null;
  heroEyebrow: string | null;
  headline: string;
  heroBody: string | null;
  stats: { id: string; value: string; label: string }[];
  featuredChampionships: Championship[];
  achievements: { id: string; title: string; detail: string | null }[];
  partners: { id: string; name: string; logo: Media | null; url: string | null }[];
};

export type SiteSetting = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string | null;
  mapQuery: string | null;
  facebook: string | null;
  instagram: string | null;
  youtube: string | null;
};
