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
};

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
