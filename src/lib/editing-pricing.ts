export const EDITING_SERVICE = "Short-Form/Long-Form Editing";
export const CLIENT_FOOTAGE_RATE_USD = 50;

export const EDITING_DISCLAIMER =
  "This is an indicative estimate based on final delivered runtime, not a binding quotation. Your final project investment is confirmed personally after reviewing your brief.";

export const EDITING_CONDITIONS = [
  "Supplied-footage video editing is priced per finished minute of your final delivered video—never by raw footage length or production stages.",
  "You supply the pre-recorded footage unless another service (such as AI, 2D, or 3D production) is selected.",
  "Revisions refine the agreed creative direction so your finished visual asset matches your release goals.",
  "Custom source-footage preparation, filming, or additional multi-platform cut-downs beyond the agreed deliverable can be discussed in your inquiry.",
];

export type LegacyPackageForReview = {
  id: string;
  category: string;
  name: string;
  price: number | null;
  unit: string;
  note: string;
};

/**
 * Archived multi-tier packages removed from public pricing so customers see one clear price per service.
 * Kept for administrator review in the Admin Panel only.
 */
export const LEGACY_PACKAGES_FOR_REVIEW: LegacyPackageForReview[] = [
  {
    id: "essential",
    category: "Short-Form Tiers",
    name: "Essential Edit",
    price: 35,
    unit: "per video (15–30s)",
    note: "Replaced by unified $50 / finished minute editing rate.",
  },
  {
    id: "signature",
    category: "Short-Form Tiers",
    name: "Signature Edit",
    price: 55,
    unit: "per video (up to 60s)",
    note: "Replaced by unified $50 / finished minute editing rate.",
  },
  {
    id: "advanced",
    category: "Short-Form Tiers",
    name: "Advanced Edit",
    price: 85,
    unit: "starting (up to 90s)",
    note: "Replaced by unified $50 / finished minute editing rate.",
  },
  {
    id: "creator-essential",
    category: "YouTube & Creator Tiers",
    name: "Creator Essential",
    price: 110,
    unit: "up to 10 min final",
    note: "Replaced by $50 / finished minute pricing.",
  },
  {
    id: "creator-studio",
    category: "YouTube & Creator Tiers",
    name: "Creator Studio",
    price: 175,
    unit: "up to 15 min final",
    note: "Replaced by $50 / finished minute pricing.",
  },
  {
    id: "story-led",
    category: "YouTube & Creator Tiers",
    name: "Story-led Production",
    price: 275,
    unit: "starting (15–30 min)",
    note: "Replaced by $50 / finished minute pricing.",
  },
  {
    id: "single-podcast",
    category: "Podcast Bundles",
    name: "Single-camera Podcast Episode",
    price: 150,
    unit: "up to 60 min final",
    note: "Review whether to fold podcast edits into $50 / finished minute or reintroduce as a single fixed service.",
  },
  {
    id: "multi-podcast",
    category: "Podcast Bundles",
    name: "Multi-camera Podcast Episode",
    price: 225,
    unit: "up to 60 min final",
    note: "Review whether multi-camera podcast sync stays a custom quote or per-minute rate.",
  },
  {
    id: "podcast-3",
    category: "Podcast Bundles",
    name: "3 Vertical Podcast Clips",
    price: 90,
    unit: "3 clips",
    note: "Multi-clip pack archived; flag for admin consolidation review.",
  },
  {
    id: "podcast-5",
    category: "Podcast Bundles",
    name: "5 Vertical Podcast Clips",
    price: 140,
    unit: "5 clips",
    note: "Multi-clip pack archived; flag for admin consolidation review.",
  },
  {
    id: "stream-highlight",
    category: "Gaming & Stream Tiers",
    name: "Stream Highlight Video",
    price: 125,
    unit: "starting",
    note: "Replaced by $50 / finished minute or custom quote.",
  },
  {
    id: "gaming-montage",
    category: "Gaming & Stream Tiers",
    name: "Gaming Montage",
    price: 150,
    unit: "starting",
    note: "Replaced by $50 / finished minute or custom quote.",
  },
  {
    id: "stream-clip",
    category: "Gaming & Stream Tiers",
    name: "Stream-to-Short-form Clips",
    price: 35,
    unit: "per clip",
    note: "Replaced by $50 / finished minute pricing.",
  },
  {
    id: "promo-basic",
    category: "Promotional Tiers",
    name: "Basic Promotional Edit",
    price: 175,
    unit: "starting",
    note: "Overlap with $180 short_form pack and $50/min video editing—review in Admin.",
  },
  {
    id: "promo-advanced",
    category: "Promotional Tiers",
    name: "Advanced Promotional Edit",
    price: 275,
    unit: "starting",
    note: "Archived tier; use $50/min or custom quotation.",
  },
  {
    id: "monthly-4",
    category: "Monthly Editing Partnerships",
    name: "Creator Starter (4/mo)",
    price: 135,
    unit: "per month",
    note: "Multi-tier retainer removed publicly; flag for admin review if a single retainer service is wanted.",
  },
  {
    id: "monthly-8",
    category: "Monthly Editing Partnerships",
    name: "Creator Consistency (8/mo)",
    price: 260,
    unit: "per month",
    note: "Multi-tier retainer removed publicly; flag for admin review.",
  },
  {
    id: "monthly-12",
    category: "Monthly Editing Partnerships",
    name: "Creator Publishing Partner (12/mo)",
    price: 390,
    unit: "per month",
    note: "Multi-tier retainer removed publicly; flag for admin review.",
  },
];

export function isMusicService(service: string) {
  return /Music|Animation|Lyric|Visualizer|Single Release|Cover Artwork|Creative Direction|Label/.test(
    service,
  );
}
