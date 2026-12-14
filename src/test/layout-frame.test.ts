import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Desktop layout frame and overflow guards", () => {
  it("locks root horizontal overflow without breaking sticky positioning and defines 1280px studio-frame", () => {
    const css = read("src/styles.css");
    expect(css).toContain("overflow-x: clip");
    expect(css).toContain("scrollbar-gutter: stable");
    expect(css).toContain("@utility studio-frame");
    expect(css).toContain("max-width: 80rem");
  });

  it("wraps root <main> with w-full overflow-x-clip", () => {
    const root = read("src/routes/__root.tsx");
    expect(root).toContain('<main className="w-full overflow-x-clip">');
  });

  it("aligns header, footer, and all page routes onto studio-frame", () => {
    const files = [
      "src/components/SiteChrome.tsx",
      "src/components/Festive.tsx",
      "src/components/TestimonialsCarousel.tsx",
      "src/components/DurationCalculator.tsx",
      "src/components/ProjectPlanner.tsx",
      "src/components/EditingShowcases.tsx",
      "src/components/LabelAssuranceBand.tsx",
      "src/routes/index.tsx",
      "src/routes/pricing.tsx",
      "src/routes/video-editing.tsx",
      "src/routes/music-videos.tsx",
      "src/routes/music-visuals.tsx",
      "src/routes/release-artwork.tsx",
      "src/routes/for-labels-and-management.tsx",
      "src/routes/creative-production-partner.tsx",
      "src/routes/album-cover-artwork.tsx",
      "src/routes/single-release-promo.tsx",
      "src/routes/portfolio.tsx",
      "src/routes/showreel.tsx",
      "src/routes/about.tsx",
      "src/routes/contact.tsx",
      "src/routes/blog.index.tsx",
      "src/routes/blog.$slug.tsx",
      "src/routes/auth.tsx",
      "src/routes/_authenticated/admin.tsx",
    ];
    for (const file of files) {
      expect(read(file), `${file} should use studio-frame`).toContain("studio-frame");
    }
  });
});
