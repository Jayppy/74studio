import approved from "@/lib/approved-pricing.json";
import {
  CATALOG_V2_SETTINGS_KEY,
  type CatalogService,
  type CatalogV2Config,
  type CatalogV2ServiceOverride,
  type PriceItem,
  type PriceService,
  type PricingModel,
} from "@/lib/pricing";

export const APPROVED_2D_MINIMUM = 250;

export const INQUIRY_SERVICE_BY_KEY: Record<string, string> = {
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

export const PRICING_DISPLAY_ORDER = [
  "video_editing",
  "ai_music_video",
  "2d_music_video",
  "3d_music_video",
  "visualizer",
  "album_cover",
  "single_release",
  "short_form",
] as const;

export const CATALOG_V2_DEFAULTS: Record<string, CatalogService> = {
  video_editing: {
    key: "video_editing",
    name: "Video Editing (Supplied Footage)",
    inquiry_service: "Short-Form/Long-Form Editing",
    summary:
      "Turn your supplied performance, YouTube, podcast, or promotional footage into a finished visual asset shaped to communicate clearly and hold viewer attention.",
    pricingModel: "per_minute",
    price: 50,
    unit: "finished minute",
    ctaLabel: "Get Started",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/video-editing",
    position: 0,
  },
  ai_music_video: {
    key: "ai_music_video",
    name: "AI-Generated Music Videos",
    inquiry_service: "AI Music Video",
    summary:
      "A cohesive, story-led visual asset that translates the mood, lyrics, and sonic identity of your music into an unforgettable viewing experience.",
    pricingModel: "per_minute",
    price: 80,
    unit: "finished minute",
    ctaLabel: "Order This Service",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/music-videos",
    position: 1,
  },
  "2d_music_video": {
    key: "2d_music_video",
    name: "2D Animated Music Videos",
    inquiry_service: "2D Animation",
    summary:
      "An original, hand-crafted 2D animated visual world designed around your song's narrative and unmistakable artistic identity.",
    pricingModel: "per_minute",
    price: 250,
    unit: "finished minute",
    ctaLabel: "Order This Service",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/music-videos",
    position: 2,
  },
  "3d_music_video": {
    key: "3d_music_video",
    name: "3D Animated Music Videos",
    inquiry_service: "3D Music Video",
    summary:
      "A bespoke 3D music video built to immerse listeners inside the atmosphere, world-building, and visual signature of your release.",
    pricingModel: "per_minute",
    price: 350,
    unit: "finished minute",
    ctaLabel: "Order This Service",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/music-videos",
    position: 3,
  },
  visualizer: {
    key: "visualizer",
    name: "Music Visualizers & Spotify Canvas",
    inquiry_service: "Music Visualizer",
    summary:
      "A dedicated visual branding asset that elevates how listeners experience your track across Spotify, YouTube, and streaming platforms.",
    pricingModel: "fixed",
    price: 120,
    unit: "per asset",
    ctaLabel: "Order This Service",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/music-videos",
    position: 4,
  },
  album_cover: {
    key: "album_cover",
    name: "Human-Designed Album & Single Cover Art",
    inquiry_service: "Album Cover Artwork (Non-AI / Human-Designed)",
    summary:
      "Original, 100% human-designed cover artwork crafted to define your release's visual identity across every music platform—never AI-generated.",
    pricingModel: "fixed",
    price: 80,
    unit: "per cover",
    ctaLabel: "Order This Service",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/release-artwork",
    position: 5,
  },
  single_release: {
    key: "single_release",
    name: "Complete Single Release Promotion",
    inquiry_service:
      "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
    summary:
      "A unified non-filming release suite pairing creative direction, one 100% human-designed single cover ($80 value), a full-track artwork-driven visualizer, one vertical release loop, and four promo cutdowns (excludes on-location filming and bespoke 2D/3D animation).",
    pricingModel: "fixed",
    price: 450,
    unit: "complete release suite",
    ctaLabel: "Get Started",
    active: true,
    needsReview: false,
    reviewNote: null,
    route: "/single-release-promo",
    position: 6,
  },
  short_form: {
    key: "short_form",
    name: "Short-Form Promotional Content",
    inquiry_service: "Short-Form/Long-Form Editing",
    summary:
      "A focused promotional video asset pack crafted to present your release or story clearly across short-form social feeds.",
    pricingModel: "fixed",
    price: 180,
    unit: "per promo pack",
    ctaLabel: "Request a Project",
    active: true,
    needsReview: true,
    reviewNote:
      "Retained existing $180 promo pack rate. Confirm whether to keep this fixed pack or unify client-footage short promos under Video Editing ($50 / finished minute).",
    route: "/video-editing",
    position: 7,
  },
};

const AUTHORITATIVE_PER_MINUTE_KEYS = new Set([
  "video_editing",
  "ai_music_video",
  "2d_music_video",
  "3d_music_video",
]);

function isValidPricingModel(value: unknown): value is PricingModel {
  return value === "per_minute" || value === "fixed" || value === "custom";
}

export function parseCatalogV2Config(
  settings: Record<string, string | null> | undefined | null,
): CatalogV2Config {
  const empty: CatalogV2Config = { version: 2, services: {} };
  const raw = settings?.[CATALOG_V2_SETTINGS_KEY];
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return empty;
    const obj = parsed as Record<string, unknown>;
    const rawServices = obj["services"];
    if (!rawServices || typeof rawServices !== "object" || Array.isArray(rawServices)) return empty;

    const services: Record<string, CatalogV2ServiceOverride> = {};
    for (const [key, val] of Object.entries(rawServices as Record<string, unknown>)) {
      if (!val || typeof val !== "object" || Array.isArray(val)) continue;
      const entry = val as Record<string, unknown>;
      const override: CatalogV2ServiceOverride = {};
      if (typeof entry["name"] === "string") override.name = entry["name"];
      if (typeof entry["summary"] === "string") override.summary = entry["summary"];
      if (isValidPricingModel(entry["pricingModel"])) override.pricingModel = entry["pricingModel"];
      if (
        entry["price"] === null ||
        (typeof entry["price"] === "number" && Number.isFinite(entry["price"]))
      )
        override.price = entry["price"] as number | null;
      if (typeof entry["unit"] === "string") override.unit = entry["unit"];
      if (typeof entry["ctaLabel"] === "string") override.ctaLabel = entry["ctaLabel"];
      if (typeof entry["active"] === "boolean") override.active = entry["active"];
      if (typeof entry["needsReview"] === "boolean") override.needsReview = entry["needsReview"];
      if (entry["reviewNote"] === null || typeof entry["reviewNote"] === "string")
        override.reviewNote = entry["reviewNote"] as string | null;
      if (typeof entry["migrated"] === "boolean") override.migrated = entry["migrated"];
      services[key] = override;
    }
    return { version: 2, services };
  } catch {
    return empty;
  }
}

export function serializeCatalogV2Config(config: CatalogV2Config): string {
  return JSON.stringify(config);
}

export function buildCatalogV2SyncPayload(services: CatalogService[]): {
  config: CatalogV2Config;
  serviceRows: Array<{
    key: string;
    name: string;
    inquiry_service: string;
    summary: string;
    minimum_charge: number | null;
    position: number;
  }>;
} {
  const overrides: Record<string, CatalogV2ServiceOverride> = {};
  const serviceRows = services.map((s) => {
    overrides[s.key] = {
      name: s.name,
      summary: s.summary,
      pricingModel: s.pricingModel,
      price: s.price,
      unit: s.unit,
      ctaLabel: s.ctaLabel,
      active: s.active,
      needsReview: s.needsReview,
      reviewNote: s.reviewNote,
      migrated: true,
    };
    return {
      key: s.key,
      name: s.name,
      inquiry_service: s.inquiry_service,
      summary: s.summary,
      minimum_charge: s.pricingModel === "custom" ? null : s.price,
      position: s.position,
    };
  });
  return {
    config: { version: 2, services: overrides },
    serviceRows,
  };
}

/**
 * Resolves the authoritative value-based catalog from live Supabase rows + `catalog_v2_config`.
 * - If a service key is marked `migrated: true` in `catalog_v2_config`, admin-saved values in config + DB take full precedence.
 * - Before database sync (`!migrated`), the 4 per-minute video rates ($50/$80/$250/$350) and value-based copy are projected cleanly, while retained fixed-price services ($120, $80, $450, $180) respect existing DB `minimum_charge` if already customized.
 */
export function resolveCatalogServices(
  dbServices: PriceService[],
  settings?: Record<string, string | null> | null,
): CatalogService[] {
  const config = parseCatalogV2Config(settings);
  const byKey = new Map(dbServices.map((s) => [s.key, s]));
  const allKeys = new Set<string>([
    ...Object.keys(CATALOG_V2_DEFAULTS),
    ...dbServices.map((s) => s.key),
  ]);

  const resolved: CatalogService[] = [];
  let customPosition = 100;

  for (const key of allKeys) {
    const def = CATALOG_V2_DEFAULTS[key];
    const db = byKey.get(key);
    const override = config.services[key];
    const migrated = override?.migrated === true;

    if (def) {
      const isAuthoritativeRate = AUTHORITATIVE_PER_MINUTE_KEYS.has(key);
      const price = migrated
        ? override?.price !== undefined
          ? override.price
          : (db?.minimum_charge ?? def.price)
        : isAuthoritativeRate
          ? def.price
          : (db?.minimum_charge ?? def.price);

      const pricingModel = migrated
        ? (override?.pricingModel ?? def.pricingModel)
        : def.pricingModel;

      resolved.push({
        key,
        name: override?.name ?? (migrated ? (db?.name ?? def.name) : def.name),
        inquiry_service: db?.inquiry_service ?? def.inquiry_service,
        summary: override?.summary ?? (migrated ? (db?.summary ?? def.summary) : def.summary),
        pricingModel,
        price: pricingModel === "custom" ? null : price,
        unit: override?.unit ?? def.unit,
        ctaLabel: override?.ctaLabel ?? def.ctaLabel,
        active: override?.active ?? def.active,
        needsReview: override?.needsReview ?? def.needsReview,
        reviewNote: override?.reviewNote !== undefined ? override.reviewNote : def.reviewNote,
        route: def.route,
        position: def.position,
      });
    } else if (db) {
      const pricingModel =
        override?.pricingModel ?? (db.minimum_charge == null ? "custom" : "fixed");
      resolved.push({
        key,
        name: override?.name ?? db.name,
        inquiry_service: db.inquiry_service,
        summary: override?.summary ?? db.summary,
        pricingModel,
        price: pricingModel === "custom" ? null : (override?.price ?? db.minimum_charge),
        unit:
          override?.unit ??
          (pricingModel === "per_minute" ? "finished minute" : "fixed investment"),
        ctaLabel: override?.ctaLabel ?? "Get Started",
        active: override?.active ?? true,
        needsReview: override?.needsReview ?? true,
        reviewNote:
          override?.reviewNote ?? "Custom database service record — review pricing and visibility.",
        position: customPosition++,
      });
    }
  }

  return sortCatalogServices(resolved);
}

export function sortCatalogServices<T extends { key: string; position?: number }>(
  services: T[],
): T[] {
  return [...services].sort((a, b) => {
    const ai = PRICING_DISPLAY_ORDER.indexOf(a.key as (typeof PRICING_DISPLAY_ORDER)[number]);
    const bi = PRICING_DISPLAY_ORDER.indexOf(b.key as (typeof PRICING_DISPLAY_ORDER)[number]);
    if (ai !== -1 || bi !== -1) {
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    }
    return (a.position ?? 999) - (b.position ?? 999);
  });
}

export function sortPricingServices(services: PriceService[]): PriceService[] {
  return sortCatalogServices(services);
}

const AI_MUSIC_VIDEO_FALLBACK: PriceService = {
  key: "ai_music_video",
  name: CATALOG_V2_DEFAULTS["ai_music_video"]!.name,
  inquiry_service: "AI Music Video",
  summary: CATALOG_V2_DEFAULTS["ai_music_video"]!.summary,
  minimum_charge: 80,
  bundle_includes: null,
  bundle_discount_percent: null,
  items: [],
};

/**
 * Legacy helper retained for backward compatibility with older database rows.
 * Value-based pricing now relies on `resolveCatalogServices`.
 */
export function hydrateApprovedPricing(services: PriceService[]): PriceService[] {
  return services.map((service) => {
    const def = CATALOG_V2_DEFAULTS[service.key];
    if (!def) return service;
    if (AUTHORITATIVE_PER_MINUTE_KEYS.has(service.key) && service.minimum_charge == null) {
      return {
        ...service,
        minimum_charge: def.price,
      };
    }
    return service;
  });
}

export function fallbackPricingData(): {
  services: PriceService[];
  catalog: CatalogService[];
  settings: Record<string, string | null>;
} {
  const fromApproved: PriceService[] = approved.map((svc) => {
    const def = CATALOG_V2_DEFAULTS[svc.key];
    return {
      key: svc.key,
      name: def?.name ?? svc.name,
      inquiry_service: INQUIRY_SERVICE_BY_KEY[svc.key] ?? svc.name,
      summary: def?.summary ?? svc.scope,
      minimum_charge:
        def && AUTHORITATIVE_PER_MINUTE_KEYS.has(svc.key) ? def.price : svc.minimum_charge,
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
    };
  });

  const combined = sortPricingServices([AI_MUSIC_VIDEO_FALLBACK, ...fromApproved]);
  const settings: Record<string, string | null> = {
    base_currency: "USD",
    revision_policy: null,
    turnaround_policy: null,
    payment_terms: null,
  };

  return {
    services: combined,
    catalog: resolveCatalogServices(combined, settings),
    settings,
  };
}
