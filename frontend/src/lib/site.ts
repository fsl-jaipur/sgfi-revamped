// Site-wide data that isn't content: the site origin, the logo and portrait
// paths, the registration sport list and the sample Player ID record (the
// Player ID verification demo until Phase 2). Contact details live in the CMS
// (Site settings).

// Public origin of this deployment (staging and production differ). No trailing slash.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://studentgames.ind.in").replace(/\/$/, "");

// Self-hosted media in /public/images, served through next/image as AVIF/WebP.
// The originals came from the old site's /assets/images (see
// scripts/fetch-legacy-images.mjs). Phase 1 moves these into the CMS media library.
const IMG = "/images";

/** "Sunil Chaudhary" -> "sunil-chaudhary" */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const media = {
  logo: `${IMG}/logo.png`,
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

/** States and union territories for the registration form. The English name is what is stored. */
export const indianStates: { en: string; hi: string }[] = [
  { en: "Andhra Pradesh", hi: "आंध्र प्रदेश" },
  { en: "Arunachal Pradesh", hi: "अरुणाचल प्रदेश" },
  { en: "Assam", hi: "असम" },
  { en: "Bihar", hi: "बिहार" },
  { en: "Chhattisgarh", hi: "छत्तीसगढ़" },
  { en: "Goa", hi: "गोवा" },
  { en: "Gujarat", hi: "गुजरात" },
  { en: "Haryana", hi: "हरियाणा" },
  { en: "Himachal Pradesh", hi: "हिमाचल प्रदेश" },
  { en: "Jharkhand", hi: "झारखंड" },
  { en: "Karnataka", hi: "कर्नाटक" },
  { en: "Kerala", hi: "केरल" },
  { en: "Madhya Pradesh", hi: "मध्य प्रदेश" },
  { en: "Maharashtra", hi: "महाराष्ट्र" },
  { en: "Manipur", hi: "मणिपुर" },
  { en: "Meghalaya", hi: "मेघालय" },
  { en: "Mizoram", hi: "मिज़ोरम" },
  { en: "Nagaland", hi: "नागालैंड" },
  { en: "Odisha", hi: "ओडिशा" },
  { en: "Punjab", hi: "पंजाब" },
  { en: "Rajasthan", hi: "राजस्थान" },
  { en: "Sikkim", hi: "सिक्किम" },
  { en: "Tamil Nadu", hi: "तमिलनाडु" },
  { en: "Telangana", hi: "तेलंगाना" },
  { en: "Tripura", hi: "त्रिपुरा" },
  { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
  { en: "Uttarakhand", hi: "उत्तराखंड" },
  { en: "West Bengal", hi: "पश्चिम बंगाल" },
  { en: "Andaman and Nicobar Islands", hi: "अंडमान और निकोबार द्वीपसमूह" },
  { en: "Chandigarh", hi: "चंडीगढ़" },
  { en: "Dadra and Nagar Haveli and Daman and Diu", hi: "दादरा और नगर हवेली और दमन और दीव" },
  { en: "Delhi", hi: "दिल्ली" },
  { en: "Jammu and Kashmir", hi: "जम्मू और कश्मीर" },
  { en: "Ladakh", hi: "लद्दाख" },
  { en: "Lakshadweep", hi: "लक्षद्वीप" },
  { en: "Puducherry", hi: "पुडुचेरी" },
];

/** Stored values for the form's gender and board choices; labels come from the dictionary (same order). */
export const genderValues = ["male", "female", "other"] as const;
export const boardValues = ["cbse", "icse", "state", "other"] as const;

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

export const reviews = [
  { name: "Rohit Meena", place: "Jaipur, Rajasthan", sport: "kabaddi", stars: 5, text: "My son played his first inter-school kabaddi match through SGFI and came home grinning ear to ear. The organisation on match day was better than I expected — on time, well refereed, no chaos." },
  { name: "Priya Sharma", place: "Udaipur, Rajasthan", sport: "chess", stars: 5, text: "As a chess coach, I've taken students to a lot of district meets. SGFI's mind sports category is by far the most professionally run — clean pairings, proper clocks, no disputes." },
  { name: "Aarav Kumawat", place: "Jodhpur, Rajasthan", sport: "cricket", stars: 4, text: "Good tournament structure and a proper points table for once. Only wish the Jodhpur ground had better seating for parents — everything else about the SGFI cricket league was solid." },
  { name: "Nisha Choudhary", place: "Kota, Rajasthan", sport: "khokho", stars: 5, text: "Kho-kho barely gets a stage anywhere these days, so seeing SGFI run a full girls' league with real medals in Kota meant a lot to our whole team." },
  { name: "Vikram Singh Rathore", place: "Ajmer, Rajasthan", sport: "wrestling", stars: 4, text: "Weight categories were handled fairly and the mat supervision was strict about safety, which as a parent is really what I was watching for. Registration could be a little faster though." },
  { name: "Simran Bhati", place: "Bikaner, Rajasthan", sport: "badminton", stars: 5, text: "Every match was on schedule and the umpiring felt genuinely neutral, even in the close ones. My daughter's already asking when the next SGFI badminton season opens." },
] as const;
