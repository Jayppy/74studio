export const EDITING_SERVICE = "Short-Form/Long-Form Editing";
export const CLIENT_FOOTAGE_RATE_USD = 50;

export const EDITING_DISCLAIMER =
  "This is an indicative estimate based on your selected scope, not a binding quotation. Your final project investment and milestone schedule are confirmed personally after reviewing your brief.";

export const EDITING_CONDITIONS = [
  "Music videos and short promos using supplied footage are priced per finished minute ($50/min; $150 minimum engagement) — never by raw footage length.",
  "YouTube (up to 15 mins), Podcast (45–90 mins), Short-Form Packs, and Retainers carry predictable flat rates with no per-minute surprises.",
  "Every approved package includes two consolidated revision rounds within scope; genuine studio technical errors are corrected free of charge.",
  "You supply pre-recorded footage, audio, and creative brief unless filming, 2D/3D animation, or AI production is selected separately.",
];

export type CalculatorProjectTrack = "music" | "creator";

export type MusicPostProductionRate = {
  key: string;
  title: string;
  rateLabel: string;
  serviceKey: string;
};

export const MUSIC_POST_PRODUCTION_RATES: readonly MusicPostProductionRate[] = [
  {
    key: "video_editing",
    title: "Supplied-Footage Music Video Edit",
    rateLabel: "$50 / min",
    serviceKey: "video_editing",
  },
  {
    key: "ai_music_video",
    title: "AI-Assisted Visuals",
    rateLabel: "$80 / min",
    serviceKey: "ai_music_video",
  },
  {
    key: "2d_music_video",
    title: "2D Animation",
    rateLabel: "$250 / min",
    serviceKey: "2d_music_video",
  },
  {
    key: "3d_music_video",
    title: "3D Music Videos",
    rateLabel: "$350 / min",
    serviceKey: "3d_music_video",
  },
] as const;

export type CreatorEditingPackage = {
  id: string;
  name: string;
  shortTitle: string;
  priceUsd: number;
  priceSuffix: string;
  sublabel: string;
  description: string;
  category: "package" | "retainer";
  badge?: string;
  arrangement: "One-time" | "Monthly" | "Other recurring arrangement";
  ctaLabel: string;
};

export const CREATOR_EDITING_PACKAGES: readonly CreatorEditingPackage[] = [
  {
    id: "short-form-pack",
    name: "Short-Form Social Pack (6 Clips)",
    shortTitle: "Short-Form Social Pack",
    priceUsd: 180,
    priceSuffix: "$180 ($30 / clip)",
    sublabel: "Single clips available at $40 each",
    description:
      "High-retention 9:16 vertical cuts for Reels, TikTok, and Shorts with scroll-stopping hooks, dynamic captions, and clean audio finishing.",
    category: "package",
    arrangement: "One-time",
    ctaLabel: "Book a Creator Package",
  },
  {
    id: "single-short-clip",
    name: "Single Short-Form Vertical Clip",
    shortTitle: "Single Short-Form Clip",
    priceUsd: 40,
    priceSuffix: "$40 / clip",
    sublabel: "9:16 Reels, TikTok or Shorts cut",
    description:
      "Standalone vertical hook cut from your supplied footage with captions, clean transitions, and balanced music/dialogue audio.",
    category: "package",
    arrangement: "One-time",
    ctaLabel: "Book a Creator Package",
  },
  {
    id: "youtube-long-form",
    name: "YouTube Long-Form Edit (Up to 15 mins)",
    shortTitle: "YouTube Edit (Up to 15m)",
    priceUsd: 180,
    priceSuffix: "From $180",
    sublabel: "Flat rate up to 15 min finished episode",
    description:
      "Tight narrative pacing, b-roll integration, clean titles, colour correction, and balanced vocal audio ready for upload.",
    category: "package",
    arrangement: "One-time",
    ctaLabel: "Book a Creator Package",
  },
  {
    id: "podcast-episode",
    name: "Podcast & Long-Form Episode (45–90 mins)",
    shortTitle: "Podcast Episode (45–90m)",
    priceUsd: 350,
    priceSuffix: "From $350",
    sublabel: "Flat rate multi-cam episode",
    description:
      "Multi-cam syncing, dead-air cleanup, lower-third titles, intro/outro assembly, and broadcast-level audio polish.",
    category: "package",
    arrangement: "One-time",
    ctaLabel: "Book a Creator Package",
  },
  {
    id: "weekly-creator-retainer",
    name: "Weekly Creator Growth Retainer",
    shortTitle: "Weekly Creator Retainer",
    priceUsd: 500,
    priceSuffix: "$500 / week ($2,000 / mo)",
    sublabel: "Best Value for Active Channels",
    badge: "Best Value",
    description:
      "Includes 1 full long-form edit (45–90 mins) + 6 vertical short-form clips every week, dedicated studio turnaround, reusable brand templates, and priority support.",
    category: "retainer",
    arrangement: "Other recurring arrangement",
    ctaLabel: "Start Weekly Retainer",
  },
  {
    id: "monthly-visual-partner",
    name: "Monthly Visual Content Partner",
    shortTitle: "Monthly Content Partner",
    priceUsd: 600,
    priceSuffix: "$600 / month",
    sublabel: "For artists, managers & labels",
    badge: "Monthly Retainer",
    description:
      "8 short-form edits per month (up to 30 seconds/asset from client-supplied footage, music & artwork), captions & motion titles, 9:16 delivery, monthly planning, and 1 consolidated feedback round per batch. Excludes filming, full music videos, and custom animation.",
    category: "retainer",
    arrangement: "Monthly",
    ctaLabel: "Start Monthly Retainer",
  },
] as const;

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
