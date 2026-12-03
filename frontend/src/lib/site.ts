// Site-wide data that isn't copy: contact details, media, and the sample
// tables carried over from the old static site. Phase 1 moves the content
// into the CMS; Phase 2 replaces sample tables with live data.

// Public origin of this deployment (staging and production differ). No trailing slash.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://studentgames.ind.in").replace(/\/$/, "");

export const contact = {
  phone: "+91 96603 21081",
  phoneHref: "tel:+919660321081",
  whatsapp: "+91 88902 72222",
  whatsappHref: "https://wa.me/918890272222",
  email: "studentgameindia@gmail.com",
  facebook: "https://www.facebook.com/STUDENTGAMESFEDERATIONOFINDIA/",
};

// Self-hosted media in /public/images, served through next/image as AVIF/WebP.
// The originals came from the old site's /assets/images (see
// scripts/fetch-legacy-images.mjs). Phase 1 moves these into the CMS media library.
const IMG = "/images";

/** "Sunil Chaudhary" -> "sunil-chaudhary" */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const media = {
  logo: `${IMG}/logo.png`,
  hero: `${IMG}/hero-basketball.jpeg`,
  heroAlt: "Students competing in a school basketball match at an SGFI event",
  heroSecondary: `${IMG}/cricket.jpeg`,
  gallery: [
    { src: `${IMG}/gallery/img1.jpg`, alt: "SGFI student athletes at an inter-school competition" },
    { src: `${IMG}/gallery/img2.jpg`, alt: "Award ceremony at an SGFI event" },
    { src: `${IMG}/gallery/img3.jpg`, alt: "Students lined up for an SGFI track event" },
    { src: `${IMG}/gallery/img4.jpg`, alt: "Team sport action from an SGFI tournament" },
    { src: `${IMG}/gallery/img5.jpg`, alt: "Young players competing at an SGFI ground" },
    { src: `${IMG}/gallery/img6.jpg`, alt: "Medal presentation at an SGFI closing ceremony" },
    { src: `${IMG}/gallery/img7.jpg`, alt: "Students cheering during an SGFI school event" },
  ],
  sportIcon: (file: string) => `${IMG}/sports/${file}`,
  portrait: (name: string) => `${IMG}/leaders/${slug(name)}.jpg`,
};


// TODO(Phase 0 content): replace with figures SGFI has verified (Blueprint §2).
export const stats = [
  { key: "reviews", value: "4000+" },
  { key: "events", value: "230+" },
  { key: "days", value: "250+" },
  { key: "winners", value: "3250+" },
] as const;

export const sports = [
  { key: "swimming", icon: "swimming.png" },
  { key: "tennis", icon: "tennis.png" },
  { key: "wrestling", icon: "wrestling.png" },
  { key: "yoga", icon: "yoga.png" },
  { key: "basketball", icon: "basketball.png" },
  { key: "carrom", icon: "carrom.png" },
  { key: "chess", icon: "chess.png" },
  { key: "cricket", icon: "cricket.png" },
  { key: "handball", icon: "handball.png" },
  { key: "badminton", icon: "badminton.png" },
  { key: "baseball", icon: "baseball-ball.png" },
  { key: "skating", icon: "skateboard.png" },
  { key: "kabaddi", icon: null },
  { key: "khokho", icon: null },
  { key: "gillidanda", icon: null },
  { key: "langdi", icon: null },
] as const;

export const registrationSports = [
  "kabaddi", "khokho", "gillidanda", "langdi", "cricket", "basketball", "handball", "badminton",
  "baseball", "wrestling", "judo", "chess", "carrom", "swimming", "tennis", "yoga", "skating", "athletics",
] as const;

export const leaders = [
  {
    name: "Sunil Chaudhary",
    role: { en: "President", hi: "अध्यक्ष" },
    quote:
      "As President, I am proud to lead an organisation that champions the physical and mental growth of our nation's youth. Together, we are building a healthier future.",
  },
  {
    name: "Gulab Singh",
    role: { en: "Founder & General Secretary", hi: "संस्थापक एवं महासचिव" },
    quote:
      "We founded this federation on the belief that sports are integral to education. Our mission is to foster talent and unite students across the nation through healthy competition.",
  },
  {
    name: "Jitendra Singh",
    role: { en: "Working Secretary", hi: "कार्यकारी सचिव" },
    quote:
      "My role is to ensure that our vision is executed flawlessly. We are dedicated to providing the best infrastructure and opportunities for our young athletes to shine.",
  },
];

// Carried over from the old site, where it was marked as demonstration data.
// SGFI to confirm before launch.
export const associations = [
  { state: "Rajasthan", unit: "SGFI Rajasthan State Unit", no: "SGFI/RJ/014", region: "North", head: "D. S. Rathore" },
  { state: "Delhi", unit: "SGFI Delhi NCR Unit", no: "SGFI/DL/002", region: "North", head: "Anjali Verma" },
  { state: "Uttar Pradesh", unit: "SGFI UP State Unit", no: "SGFI/UP/021", region: "North", head: "Rajeev Tiwari" },
  { state: "Punjab", unit: "SGFI Punjab State Unit", no: "SGFI/PB/009", region: "North", head: "Harpreet Kaur" },
  { state: "Haryana", unit: "SGFI Haryana State Unit", no: "SGFI/HR/011", region: "North", head: "Sandeep Yadav" },
  { state: "Maharashtra", unit: "SGFI Maharashtra State Unit", no: "SGFI/MH/017", region: "West", head: "Snehal Joshi" },
  { state: "Gujarat", unit: "SGFI Gujarat State Unit", no: "SGFI/GJ/013", region: "West", head: "Ketan Patel" },
  { state: "Madhya Pradesh", unit: "SGFI MP State Unit", no: "SGFI/MP/019", region: "Central", head: "Nidhi Chouhan" },
  { state: "West Bengal", unit: "SGFI West Bengal Unit", no: "SGFI/WB/006", region: "East", head: "Somnath Dey" },
  { state: "Bihar", unit: "SGFI Bihar State Unit", no: "SGFI/BR/008", region: "East", head: "Amit Kumar Singh" },
  { state: "Karnataka", unit: "SGFI Karnataka State Unit", no: "SGFI/KA/015", region: "South", head: "Deepa Nair" },
  { state: "Tamil Nadu", unit: "SGFI Tamil Nadu Unit", no: "SGFI/TN/012", region: "South", head: "R. Elavarasan" },
  { state: "Telangana", unit: "SGFI Telangana State Unit", no: "SGFI/TS/018", region: "South", head: "K. Sravan Kumar" },
  { state: "Kerala", unit: "SGFI Kerala State Unit", no: "SGFI/KL/010", region: "South", head: "Meera Pillai" },
] as const;

export const splTable = [
  { team: "North Zone Titans", p: 5, w: 4, l: 1, nrr: "+1.24", pts: 8 },
  { team: "West Zone Warriors", p: 5, w: 4, l: 1, nrr: "+0.87", pts: 8 },
  { team: "South Zone Strikers", p: 5, w: 3, l: 2, nrr: "+0.32", pts: 6 },
  { team: "East Zone Falcons", p: 5, w: 2, l: 3, nrr: "-0.18", pts: 4 },
  { team: "Central Zone Kings", p: 5, w: 1, l: 4, nrr: "-0.61", pts: 2 },
  { team: "Capital Zone Royals", p: 5, w: 1, l: 4, nrr: "-1.02", pts: 2 },
];

export const splFixtures = [
  { date: "12 Sep 2026", fixture: "North Zone Titans vs Capital Zone Royals", venue: "Jaipur", time: "2:00 PM" },
  { date: "14 Sep 2026", fixture: "West Zone Warriors vs Central Zone Kings", venue: "Ahmedabad", time: "2:00 PM" },
  { date: "16 Sep 2026", fixture: "South Zone Strikers vs East Zone Falcons", venue: "Bengaluru", time: "10:00 AM" },
  { date: "19 Sep 2026", fixture: "North Zone Titans vs West Zone Warriors", venue: "Jaipur", time: "2:00 PM" },
  { date: "21 Sep 2026", fixture: "Semi-Final 1", venue: "TBD", time: "TBD" },
  { date: "22 Sep 2026", fixture: "Semi-Final 2", venue: "TBD", time: "TBD" },
  { date: "26 Sep 2026", fixture: "SPL Season 4 Final", venue: "TBD", time: "TBD" },
];

export const reviews = [
  { name: "Rohit Meena", place: "Jaipur, Rajasthan", sport: "kabaddi", stars: 5, text: "My son played his first inter-school kabaddi match through SGFI and came home grinning ear to ear. The organisation on match day was better than I expected — on time, well refereed, no chaos." },
  { name: "Priya Sharma", place: "Udaipur, Rajasthan", sport: "chess", stars: 5, text: "As a chess coach, I've taken students to a lot of district meets. SGFI's mind sports category is by far the most professionally run — clean pairings, proper clocks, no disputes." },
  { name: "Aarav Kumawat", place: "Jodhpur, Rajasthan", sport: "cricket", stars: 4, text: "Good tournament structure and a proper points table for once. Only wish the Jodhpur ground had better seating for parents — everything else about the SGFI cricket league was solid." },
  { name: "Nisha Choudhary", place: "Kota, Rajasthan", sport: "khokho", stars: 5, text: "Kho-kho barely gets a stage anywhere these days, so seeing SGFI run a full girls' league with real medals in Kota meant a lot to our whole team." },
  { name: "Vikram Singh Rathore", place: "Ajmer, Rajasthan", sport: "wrestling", stars: 4, text: "Weight categories were handled fairly and the mat supervision was strict about safety, which as a parent is really what I was watching for. Registration could be a little faster though." },
  { name: "Simran Bhati", place: "Bikaner, Rajasthan", sport: "badminton", stars: 5, text: "Every match was on schedule and the umpiring felt genuinely neutral, even in the close ones. My daughter's already asking when the next SGFI badminton season opens." },
] as const;

// Sample record for the verification page; the only ID that resolves.
export const sampleRecord = {
  playerId: "SGFI-RJ-2026-000123",
  certificateIds: ["CERT-2026-000123"],
  name: "Rohit Meena",
  initials: "RM",
  school: "Kendriya Vidyalaya, Jaipur",
  stateUnit: "Rajasthan",
  events: 14,
  medals: { gold: 3, silver: 2, bronze: 1 },
  history: [
    { season: "2025–26", event: "SGFI National Kabaddi Championship", result: "Gold" },
    { season: "2024–25", event: "Rajasthan State Kabaddi Meet", result: "Gold" },
    { season: "2024–25", event: "SGFI Zonal Qualifiers, Jaipur", result: "Silver" },
    { season: "2023–24", event: "District Level Kabaddi Tournament", result: "Gold" },
    { season: "2023–24", event: "School Sports Day, Kendriya Vidyalaya", result: "Bronze" },
  ],
} as const;
