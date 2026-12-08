import approved from "@/lib/approved-pricing.json";
import type { PriceItem, PriceService } from "@/lib/pricing";

export const APPROVED_2D_MINIMUM = 450;

export const APPROVED_2D_STAGE_RATES: Record<string, number> = {
  "Creative Discovery": 15,
  "Creative Direction and Concept Development": 30,
  "Script and Story Development": 35,
  "Character Design": 60,
  "Environment and Background Design": 50,
  "Storyboarding and Animatic": 45,
  "2D Animation Production": 130,
  "Editing and Post-Production": 35,
  "Colour, Effects and Sound Synchronisation": 35,
  "Quality Control and Final Delivery": 15,
};

const INQUIRY_SERVICE_BY_KEY: Record<string, string> = {
  ai_music_video: "AI Music Video",
  "2d_music_video": "2D Animation",
  "3d_music_video": "3D Music Video",
  visualizer: "Music Visualizer",
  video_editing: "Short-Form/Long-Form Editing",
  album_cover: "Album Cover Artwork (Non-AI / Human-Designed)",
  short_form: "Short-Form/Long-Form Editing",
  single_release:
    "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
};

const AI_MUSIC_VIDEO_FALLBACK: PriceService = {
  key: "ai_music_video",
  name: "AI Music Videos",
  inquiry_service: "AI Music Video",
  summary: "AI-assisted imagery shaped by real direction, story and editing.",
  minimum_charge: null,
  bundle_includes: null,
  bundle_discount_percent: null,
  items: [
    [
      "Creative Discovery and Music Analysis",
      "We study the track, lyrics and your goals for the release.",
    ],
    [
      "Creative Direction and Treatment",
      "A written visual treatment that sets tone, look and story.",
    ],
    ["Story Development and Storyboarding", "Shot-by-shot story and storyboard frames."],
    ["Character and Visual Development", "Look development for characters and key visuals."],
    ["Environment and Scene Development", "Designing the worlds and locations of each scene."],
    ["AI Visual Production", "Generating and curating the AI imagery for every shot."],
    ["Motion Production and Animation", "Bringing stills to life with motion and animation."],
    ["Editing and Post-Production", "Cutting the video to the music and finishing it."],
    ["Colour Grading and Visual Enhancement", "Consistent colour and visual polish across shots."],
    ["Quality Control and Final Delivery", "Final checks and export of the masters."],
  ].map(([name, description], idx) => ({
    id: `ai-stage-${idx}`,
    kind: "stage",
    name: name ?? "",
    description: description ?? "",
    rate: null,
    unit: null,
    included_units: 0,
    max_units: 20,
    options: [],
  })),
};

/**
 * Hydrates 2D Animated Music Videos with the approved $450 stage distribution
 * when the database still holds unpriced null stage rows. Admin-edited rates are preserved.
 */
export function hydrateApprovedPricing(services: PriceService[]): PriceService[] {
  return services.map((service) => {
    if (service.key !== "2d_music_video") return service;
    const stages = service.items.filter((item) => item.kind === "stage");
    const unseeded =
      service.minimum_charge == null && stages.length > 0 && stages.every((s) => s.rate == null);
    if (!unseeded) return service;

    return {
      ...service,
      minimum_charge: APPROVED_2D_MINIMUM,
      items: service.items.map((item) => {
        if (item.kind === "stage") {
          const rate = APPROVED_2D_STAGE_RATES[item.name] ?? item.rate;
          return { ...item, rate };
        }
        if (
          item.kind === "choice" &&
          item.options.length > 0 &&
          item.options.every((o) => o.rate == null)
        ) {
          return {
            ...item,
            options: item.options.map((o, i) => (i === 0 ? { ...o, rate: 0 } : o)),
          };
        }
        return item;
      }),
    };
  });
}

export const PRICING_DISPLAY_ORDER = [
  "video_editing",
  "short_form",
  "2d_music_video",
  "3d_music_video",
  "visualizer",
  "album_cover",
  "ai_music_video",
  "single_release",
] as const;

export function sortPricingServices(services: PriceService[]): PriceService[] {
  return [...services].sort((a, b) => {
    const ai = PRICING_DISPLAY_ORDER.indexOf(a.key as (typeof PRICING_DISPLAY_ORDER)[number]);
    const bi = PRICING_DISPLAY_ORDER.indexOf(b.key as (typeof PRICING_DISPLAY_ORDER)[number]);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
}

export function fallbackPricingData(): {
  services: PriceService[];
  settings: Record<string, string | null>;
} {
  const fromApproved: PriceService[] = approved.map((svc) => ({
    key: svc.key,
    name: svc.name,
    inquiry_service: INQUIRY_SERVICE_BY_KEY[svc.key] ?? svc.name,
    summary: svc.scope,
    minimum_charge: svc.minimum_charge,
    bundle_includes:
      svc.key === "single_release"
        ? ["album_cover", "ai_music_video", "visualizer", "short_form"]
        : null,
    bundle_discount_percent: null,
    items: svc.items.map((item, index): PriceItem => ({
      id: `${svc.key}-${index}`,
      kind: item.kind as PriceItem["kind"],
      name: item.name,
      description: item.description,
      rate: item.rate,
      unit: item.unit,
      included_units: item.included_units,
      max_units: item.max_units,
      options: item.options,
    })),
  }));

  const combined = sortPricingServices([AI_MUSIC_VIDEO_FALLBACK, ...fromApproved]);

  return {
    services: combined,
    settings: {
      base_currency: "USD",
      revision_policy: null,
      turnaround_policy: null,
      payment_terms: null,
    },
  };
}
