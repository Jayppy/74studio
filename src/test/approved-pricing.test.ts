import { describe, expect, it } from "vitest";
import { CAMPAIGN_ENDS_AT, seasonalEstimate } from "@/lib/campaign";
import { EDITING_FAQS } from "@/lib/editing-content";
import { LEGACY_PACKAGES_FOR_REVIEW } from "@/lib/editing-pricing";
import {
  CATALOG_V2_SETTINGS_KEY,
  calculateDurationEstimate,
  formatMoney,
  formatServiceRate,
  type PriceService,
} from "@/lib/pricing";
import {
  CATALOG_V2_DEFAULTS,
  buildCatalogV2SyncPayload,
  fallbackPricingData,
  resolveCatalogServices,
  serializeCatalogV2Config,
} from "@/lib/pricing-defaults";

describe("value-based service rates", () => {
  it.each([
    ["video_editing", 50],
    ["ai_music_video", 80],
    ["2d_music_video", 250],
    ["3d_music_video", 350],
  ])("%s defaults to %i USD per finished minute", (key, expectedRate) => {
    const svc = CATALOG_V2_DEFAULTS[key];
    expect(svc).toBeDefined();
    expect(svc?.pricingModel).toBe("per_minute");
    expect(svc?.price).toBe(expectedRate);
    expect(svc?.unit).toBe("finished minute");
    expect(svc?.active).toBe(true);
  });

  it.each([
    ["visualizer", 120, false],
    ["album_cover", 75, false],
    ["single_release", 450, false],
    ["short_form", 180, true],
  ])(
    "%s retains existing consolidated fixed price (%i USD, needsReview=%s)",
    (key, price, flagged) => {
      const svc = CATALOG_V2_DEFAULTS[key];
      expect(svc).toBeDefined();
      expect(svc?.pricingModel).toBe("fixed");
      expect(svc?.price).toBe(price);
      expect(svc?.needsReview).toBe(flagged);
    },
  );

  it("calculates estimates accurately for whole and decimal minutes", () => {
    expect(calculateDurationEstimate(50, 0.5)).toEqual({
      valid: true,
      original: 25,
      minutes: 0.5,
    });
    expect(calculateDurationEstimate(80, 1.5)).toEqual({
      valid: true,
      original: 120,
      minutes: 1.5,
    });
    expect(calculateDurationEstimate(250, 3)).toEqual({
      valid: true,
      original: 750,
      minutes: 3,
    });
    expect(calculateDurationEstimate(350, 2.5)).toEqual({
      valid: true,
      original: 875,
      minutes: 2.5,
    });
    expect(calculateDurationEstimate(50, 0).valid).toBe(false);
    expect(calculateDurationEstimate(50, -1).valid).toBe(false);
    expect(calculateDurationEstimate(null, 2).valid).toBe(false);
  });

  it("projects authoritative v2 rates over pre-migration legacy DB values", () => {
    const legacyDb: PriceService[] = [
      {
        key: "video_editing",
        name: "Video Editing",
        inquiry_service: "Short-Form/Long-Form Editing",
        summary: "Old summary",
        minimum_charge: 150,
        bundle_includes: null,
        bundle_discount_percent: null,
        items: [],
      },
      {
        key: "2d_music_video",
        name: "2D Animated Music Videos",
        inquiry_service: "2D Animation",
        summary: "Old 2D stages",
        minimum_charge: 450,
        bundle_includes: null,
        bundle_discount_percent: null,
        items: [],
      },
      {
        key: "3d_music_video",
        name: "3D Music Videos",
        inquiry_service: "3D Music Video",
        summary: "Old 3D stages",
        minimum_charge: 600,
        bundle_includes: null,
        bundle_discount_percent: null,
        items: [],
      },
      {
        key: "visualizer",
        name: "Music Visualizers",
        inquiry_service: "Music Visualizer",
        summary: "Old summary",
        minimum_charge: 120,
        bundle_includes: null,
        bundle_discount_percent: null,
        items: [],
      },
    ];

    const resolved = resolveCatalogServices(legacyDb, {});
    expect(resolved.find((s) => s.key === "video_editing")?.price).toBe(50);
    expect(resolved.find((s) => s.key === "ai_music_video")?.price).toBe(80);
    expect(resolved.find((s) => s.key === "2d_music_video")?.price).toBe(250);
    expect(resolved.find((s) => s.key === "3d_music_video")?.price).toBe(350);
    expect(resolved.find((s) => s.key === "visualizer")?.price).toBe(120);
  });

  it("honors migrated admin edits (rate, visibility toggle, custom quote) immediately", () => {
    const payload = buildCatalogV2SyncPayload(Object.values(CATALOG_V2_DEFAULTS));
    payload.config.services["video_editing"] = {
      ...payload.config.services["video_editing"],
      price: 65,
      name: "Pro Video Editing",
      migrated: true,
    };
    payload.config.services["short_form"] = {
      ...payload.config.services["short_form"],
      active: false,
      needsReview: false,
      migrated: true,
    };

    const resolved = resolveCatalogServices([], {
      [CATALOG_V2_SETTINGS_KEY]: serializeCatalogV2Config(payload.config),
    });

    const video = resolved.find((s) => s.key === "video_editing");
    const shortForm = resolved.find((s) => s.key === "short_form");
    expect(video?.price).toBe(65);
    expect(video?.name).toBe("Pro Video Editing");
    expect(shortForm?.active).toBe(false);
    expect(shortForm?.needsReview).toBe(false);
  });

  it("provides offline fallback catalog leading with client-footage video editing", () => {
    const fallback = fallbackPricingData();
    const keys = fallback.catalog.map((s) => s.key);
    expect(fallback.catalog).toHaveLength(8);
    expect(keys[0]).toBe("video_editing");
    expect(keys.indexOf("video_editing")).toBeLessThan(keys.indexOf("ai_music_video"));
    expect(formatServiceRate(fallback.catalog[0]!, (usd) => formatMoney(usd, "USD"))).toEqual({
      amount: "$50.00",
      unitLabel: "per finished minute",
    });
  });

  it("keeps public FAQs free of archived tier names and moves tiers to admin review", () => {
    const faqCorpus = EDITING_FAQS.flat().join(" ");
    expect(faqCorpus).not.toMatch(/Creator Essential|Creator Studio|\$135|\$260|\$390/i);
    expect(faqCorpus).toMatch(/\$50 per finished minute/i);
    expect(LEGACY_PACKAGES_FOR_REVIEW.length).toBeGreaterThanOrEqual(15);
  });

  it("applies 10% once after duration calculation, and ends at the Lagos deadline", () => {
    const durationCalc = calculateDurationEstimate(250, 2);
    expect(durationCalc.original).toBe(500);
    expect(seasonalEstimate(durationCalc.original!, CAMPAIGN_ENDS_AT - 1)).toEqual({
      original: 500,
      percent: 10,
      total: 450,
    });
    expect(seasonalEstimate(durationCalc.original!, CAMPAIGN_ENDS_AT)).toEqual({
      original: 500,
      percent: 0,
      total: 500,
    });
    expect(seasonalEstimate(durationCalc.original!, null).total).toBe(500);
  });
});
