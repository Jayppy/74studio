import { seasonalEstimate } from "@/lib/campaign";
export const EDITING_SERVICE = "Short-Form/Long-Form Editing";
export type EditingPackage = { id: string; category: string; name: string; price: number | null; features: string[]; starting: boolean; finalMinutes?: number; rawMinutes?: number; revisions?: number; monthlyCount?: number };
export const EDITING_CATEGORIES = [
 { id: "youtube", name: "YouTube & Creator Content" }, { id: "short", name: "Social Media Content" }, { id: "podcast", name: "Podcast Production" }, { id: "gaming", name: "Gaming & Stream Content" }, { id: "brand", name: "Commercial & Promotional Content" }, { id: "monthly", name: "Monthly Editing Partnerships" }
];
export const EDITING_PACKAGES: EditingPackage[] = [
  {
    "id": "essential",
    "category": "short",
    "name": "Essential Edit",
    "price": 35,
    "features": [
      "15\u201330 seconds",
      "Clean cuts and basic captions",
      "Music synchronisation, basic audio balancing and colour adjustment",
      "One revision \u00b7 one agreed export format"
    ],
    "starting": false,
    "finalMinutes": 0.5,
    "revisions": 1
  },
  {
    "id": "signature",
    "category": "short",
    "name": "Signature Edit",
    "price": 55,
    "features": [
      "Up to 60 seconds",
      "Dynamic pacing and animated captions",
      "Sound design, visual overlays and colour polishing",
      "Two revisions \u00b7 one agreed export format"
    ],
    "starting": false,
    "finalMinutes": 1,
    "revisions": 2
  },
  {
    "id": "advanced",
    "category": "short",
    "name": "Advanced Edit",
    "price": 85,
    "features": [
      "Up to 90 seconds",
      "Custom motion graphics, multiple footage sources",
      "Complex transitions, effects and involved storytelling",
      "Final pricing based on complexity"
    ],
    "starting": true,
    "finalMinutes": 1.5
  },
  {
    "id": "creator-essential",
    "category": "youtube",
    "name": "Creator Essential",
    "price": 110,
    "features": [
      "Up to 10 minutes final video \u00b7 45 minutes raw footage",
      "Clean editing and narrative flow",
      "Basic titles, audio balancing and colour correction",
      "One revision"
    ],
    "starting": false,
    "finalMinutes": 10,
    "rawMinutes": 45,
    "revisions": 1
  },
  {
    "id": "creator-studio",
    "category": "youtube",
    "name": "Creator Studio",
    "price": 175,
    "features": [
      "Up to 15 minutes final video \u00b7 90 minutes raw footage",
      "Improved pacing, supplied B-roll and sound polish",
      "Captions or callouts as agreed \u00b7 basic motion graphics",
      "Two revisions"
    ],
    "starting": false,
    "finalMinutes": 15,
    "rawMinutes": 90,
    "revisions": 2
  },
  {
    "id": "story-led",
    "category": "youtube",
    "name": "Story-led Production",
    "price": 275,
    "features": [
      "15\u201330 minutes final video",
      "Involved storytelling and multi-camera footage where applicable",
      "Advanced motion graphics and substantial B-roll",
      "Custom production scope"
    ],
    "starting": true,
    "finalMinutes": 30
  },
  {
    "id": "single-podcast",
    "category": "podcast",
    "name": "Single-camera Podcast Episode",
    "price": 150,
    "features": [
      "Up to 60 minutes final video",
      "Episode editing, basic audio balancing and colour correction",
      "Intro/outro integration where supplied",
      "Two revisions"
    ],
    "starting": true,
    "finalMinutes": 60,
    "revisions": 2
  },
  {
    "id": "multi-podcast",
    "category": "podcast",
    "name": "Multi-camera Podcast Episode",
    "price": 225,
    "features": [
      "Up to 60 minutes final video",
      "Multi-camera synchronisation and camera switching",
      "Audio synchronisation, polish and supplied intro/outro",
      "Two revisions"
    ],
    "starting": true,
    "finalMinutes": 60,
    "revisions": 2
  },
  {
    "id": "podcast-3",
    "category": "podcast",
    "name": "3 Vertical Podcast Clips",
    "price": 90,
    "features": [
      "Three vertical promotional clips",
      "Scope and source footage agreed before production"
    ],
    "starting": false
  },
  {
    "id": "podcast-5",
    "category": "podcast",
    "name": "5 Vertical Podcast Clips",
    "price": 140,
    "features": [
      "Five vertical promotional clips",
      "Scope and source footage agreed before production"
    ],
    "starting": false
  },
  {
    "id": "stream-highlight",
    "category": "gaming",
    "name": "Stream Highlight Video",
    "price": 125,
    "features": [
      "Highlights from supplied stream footage",
      "Larger source-footage requirements need a custom quote"
    ],
    "starting": true
  },
  {
    "id": "gaming-montage",
    "category": "gaming",
    "name": "Gaming Montage",
    "price": 150,
    "features": [
      "Gameplay montage from supplied footage",
      "Source-footage limits agreed in your quote"
    ],
    "starting": true
  },
  {
    "id": "stream-clip",
    "category": "gaming",
    "name": "Stream-to-Short-form Clips",
    "price": 35,
    "features": [
      "Per clip from supplied stream footage",
      "Larger source-footage requirements need a custom quote"
    ],
    "starting": true
  },
  {
    "id": "promo-basic",
    "category": "brand",
    "name": "Basic Promotional Edit",
    "price": 175,
    "features": [
      "Promotional editing using supplied footage",
      "Scope and formats agreed in your quotation"
    ],
    "starting": true
  },
  {
    "id": "promo-advanced",
    "category": "brand",
    "name": "Advanced Promotional Edit",
    "price": 275,
    "features": [
      "More involved promotional editing",
      "Scope, effects and formats agreed in your quotation"
    ],
    "starting": true
  },
  {
    "id": "commercial",
    "category": "brand",
    "name": "Product & Commercial Editing",
    "price": null,
    "features": [
      "Custom quotation after reviewing your brief"
    ],
    "starting": true
  },
  {
    "id": "monthly-4",
    "category": "monthly",
    "name": "Creator Starter",
    "price": 135,
    "features": [
      "4 Essential-style short-form videos per month",
      "Agreed footage limits and delivery schedule",
      "One revision per video",
      "Signature and Advanced editing quoted separately"
    ],
    "starting": false,
    "finalMinutes": 0.5,
    "revisions": 1,
    "monthlyCount": 4
  },
  {
    "id": "monthly-8",
    "category": "monthly",
    "name": "Creator Consistency",
    "price": 260,
    "features": [
      "8 Essential-style short-form videos per month",
      "Agreed footage limits and delivery schedule",
      "One revision per video",
      "Signature and Advanced editing quoted separately"
    ],
    "starting": false,
    "finalMinutes": 0.5,
    "revisions": 1,
    "monthlyCount": 8
  },
  {
    "id": "monthly-12",
    "category": "monthly",
    "name": "Creator Publishing Partner",
    "price": 390,
    "features": [
      "12 Essential-style short-form videos per month",
      "Agreed footage limits and delivery schedule",
      "One revision per video",
      "Signature and Advanced editing quoted separately"
    ],
    "starting": false,
    "finalMinutes": 0.5,
    "revisions": 1,
    "monthlyCount": 12
  }
];
export const EDITING_DISCLAIMER = "This is an indicative estimate, not a binding quotation. Your final project investment will be confirmed after reviewing your requirements.";
export const EDITING_CONDITIONS = [
 "All displayed prices are starting estimates. Final prices depend on footage duration, final runtime, complexity, deliverables and deadlines.",
 "You supply the raw footage unless otherwise agreed. Filming, original production, AI-generated footage and complete advertising campaign development are not included.",
 "Two revisions are included only where specified. A revision refines the agreed direction, rather than introducing a different project scope.",
 "Additional raw footage may affect your quote. Rush delivery is subject to availability and may attract an agreed fee.",
 "Additional aspect ratios and deliverables may be quoted separately. Third-party assets, stock footage, licensing and project/source files are not automatically included.",
 "Monthly packages have fixed deliverable counts and defined schedules, Essential-style editing and one revision per video. No unlimited footage or revisions; Signature and Advanced editing are quoted separately.",
 "Monthly package savings do not stack with the seasonal promotion. Booking and final quotation confirm any applicable offer."
];
export type EditingInput = { packageId: string; finalMinutes: number; rawMinutes: number; videos: number; formats: number; complexity: string; deadline: string; arrangement: string };
export function editingEstimate(input: EditingInput, now: number | null) {
 const p = EDITING_PACKAGES.find(p => p.id === input.packageId);
 const reasons: string[] = [];
 if (!p) return { original: null, total: null, percent: 0, reasons: ["Choose a package."], custom: true };
 if (p.starting) reasons.push("This package needs a personalised scope review.");
 if (p.finalMinutes != null && input.finalMinutes > p.finalMinutes) reasons.push("Final runtime exceeds the package allowance.");
 if (p.rawMinutes != null && input.rawMinutes > p.rawMinutes) reasons.push("Raw footage exceeds the package allowance.");
 if (p.rawMinutes == null && input.rawMinutes > 0) reasons.push("Source-footage limits will be confirmed in your quote.");
 if (input.formats > 1) reasons.push("Additional output formats need a quotation.");
 if (input.complexity !== "Package scope") reasons.push("Custom complexity needs a quotation.");
 if (input.deadline) reasons.push("Delivery availability and any rush fee need confirmation.");
 if (input.arrangement === "Monthly" && !p.monthlyCount) reasons.push("Recurring scope needs a monthly quotation.");
 if (p.monthlyCount && input.videos !== p.monthlyCount) reasons.push("Video count differs from the monthly package.");
 if (![input.finalMinutes,input.rawMinutes,input.videos,input.formats].every(Number.isFinite) || input.finalMinutes <= 0 || input.rawMinutes < 0 || input.videos < 1 || !Number.isInteger(input.videos) || input.formats < 1 || !Number.isInteger(input.formats)) reasons.push("Enter valid durations and whole-number quantities.");
 const original = p.price == null ? null : p.price * (p.monthlyCount || p.id.startsWith("podcast-") ? 1 : Math.max(1, Math.floor(input.videos)));
 const offer = original == null ? null : seasonalEstimate(original, p.monthlyCount ? null : now);
 return { original, total: offer?.total ?? null, percent: offer?.percent ?? 0, reasons, custom: reasons.length > 0 || p.price == null };
}
export function isMusicService(service: string) { return /Music|Animation|Lyric|Visualizer|Single Release/.test(service); }
