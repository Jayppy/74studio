import { describe, expect, it } from "vitest";
import approved from "@/lib/approved-pricing.json";
import { defaultSelection, estimate, type PriceService } from "@/lib/pricing";
import { CAMPAIGN_ENDS_AT, seasonalEstimate } from "@/lib/campaign";

const services: PriceService[] = approved.map((s) => ({
  ...s,
  summary: s.scope,
  inquiry_service: s.name,
  bundle_includes: null,
  bundle_discount_percent: null,
  items: s.items.map((i, n) => ({
    ...i,
    id: String(n),
    kind: i.kind as "stage" | "quantity" | "choice",
  })),
}));
describe("approved service rates", () => {
  it.each([
    ["3d_music_video", 600, 10],
    ["visualizer", 120, 8],
    ["video_editing", 150, 8],
    ["album_cover", 75, 8],
    ["short_form", 180, 8],
    ["single_release", 450, 9],
  ])("%s respects its approved minimum and stage total", (key, total, count) => {
    const s = services.find((s) => s.key === key);
    if (!s) throw new Error("Missing approved service");
    expect(s.minimum_charge).toBe(total);
    expect(s.items.filter((i) => i.kind === "stage")).toHaveLength(Number(count));
    expect(estimate(s, defaultSelection(s))).toMatchObject({ total, subtotal: total, unpriced: 0 });
  });
  it.each([
    ["3d_music_video", "Characters", 75, 1],
    ["3d_music_video", "Environments", 60, 1],
    ["3d_music_video", "Scenes", 25, 3],
    ["3d_music_video", "Final runtime", 150, 1],
    ["visualizer", "Final runtime", 20, 3],
    ["video_editing", "Final runtime", 30, 3],
    ["video_editing", "Additional final formats", 5, 0],
    ["album_cover", "Additional concepts", 25, 0],
    ["album_cover", "Additional formats", 10, 0],
    ["short_form", "Promotional videos", 45, 3],
    ["short_form", "Additional platform formats", 10, 0],
    ["single_release", "Promotional videos", 45, 3],
    ["single_release", "Additional artwork variations", 25, 0],
  ])(
    "charges the approved %s %s rate only beyond the starter quantity",
    (key, name, rate, included) => {
      const s = services.find((s) => s.key === key);
      const i = s?.items.find((i) => i.name === name);
      if (!s || !i) throw new Error("Missing quantity");
      expect(i.rate).toBe(rate);
      expect(i.included_units).toBe(included);
      const selection = defaultSelection(s);
      expect(estimate(s, selection).total).toBe(s.minimum_charge);
      expect(estimate(s, { ...selection, [i.id]: i.included_units + 1 }).total).toBe(
        (s.minimum_charge ?? 0) + Number(rate),
      );
    },
  );
  it.each([
    ["3d_music_video", "Visual complexity", 75, 150],
    ["3d_music_video", "Animation complexity", 100, 200],
    ["visualizer", "Visual style complexity", 50, 100],
  ])("uses the approved %s %s surcharges", (key, name, advanced, premium) => {
    const s = services.find((s) => s.key === key);
    const i = s?.items.find((i) => i.name === name);
    if (!s || !i) throw new Error("Missing complexity");
    expect(estimate(s, { ...defaultSelection(s), [i.id]: 1 }).total).toBe(
      (s.minimum_charge ?? 0) + Number(advanced),
    );
    expect(estimate(s, { ...defaultSelection(s), [i.id]: 2 }).total).toBe(
      (s.minimum_charge ?? 0) + Number(premium),
    );
  });
  it("applies 10% once after the minimum, and ends at the Lagos deadline", () => {
    expect(seasonalEstimate(600, CAMPAIGN_ENDS_AT - 1)).toEqual({
      original: 600,
      percent: 10,
      total: 540,
    });
    expect(seasonalEstimate(600, CAMPAIGN_ENDS_AT)).toEqual({
      original: 600,
      percent: 0,
      total: 600,
    });
    expect(seasonalEstimate(600, null).total).toBe(600);
  });
});
