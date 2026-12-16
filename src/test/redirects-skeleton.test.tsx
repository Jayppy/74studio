import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GlobalSkeletonLoader } from "@/components/GlobalSkeletonLoader";
import { resolveCanonicalRedirect } from "@/lib/redirects";

describe("canonical redirects and root crawler assets", () => {
  it("permanently redirects www host requests to non-www 74-studio.com", () => {
    const res = resolveCanonicalRedirect(new Request("https://www.74-studio.com/pricing?cur=USD"));
    expect(res?.status).toBe(301);
    expect(res?.headers.get("location")).toBe("https://74-studio.com/pricing?cur=USD");
  });

  it("permanently strips trailing slashes on non-root pages instead of temporary 307", () => {
    const res = resolveCanonicalRedirect(new Request("https://74-studio.com/video-editing/"));
    expect(res?.status).toBe(301);
    expect(res?.headers.get("location")).toBe("https://74-studio.com/video-editing");
  });

  it("permanently redirects legacy 404 alias paths and .html extensions", () => {
    for (const [from, to] of [
      ["/index.html", "/"],
      ["/services", "/"],
      ["/work", "/portfolio"],
      ["/music-video", "/music-videos"],
      ["/visualizers", "/music-visuals"],
      ["/lyric-videos", "/music-visuals"],
      ["/album-cover", "/album-cover-artwork"],
      ["/ugc", "/video-editing"],
      ["/ugc-ads", "/video-editing"],
      ["/pricing.html", "/pricing"],
      ["/articles", "/blog"],
      ["/enquire", "/contact"],
    ] as const) {
      const res = resolveCanonicalRedirect(new Request(`https://74-studio.com${from}`));
      expect(res?.status).toBe(301);
      expect(res?.headers.get("location")).toBe(`https://74-studio.com${to}`);
    }
  });

  it("leaves canonical routes, static assets, and genuine unknown URLs untouched", () => {
    expect(resolveCanonicalRedirect(new Request("https://74-studio.com/video-editing"))).toBeNull();
    expect(
      resolveCanonicalRedirect(new Request("https://74-studio.com/definitely-not-a-page")),
    ).toBeNull();
    expect(resolveCanonicalRedirect(new Request("https://74-studio.com/favicon.ico"))).toBeNull();
  });

  it("provides root favicon.ico, favicon.png, apple-touch-icon.png, and downloadable label & agency PDFs", () => {
    for (const file of [
      "favicon.ico",
      "favicon.png",
      "apple-touch-icon.png",
      "74-studio-label-capabilities-deck.pdf",
      "74-studio-agency-capabilities-deck.pdf",
      "74-studio-mutual-nda.pdf",
    ]) {
      expect(fs.existsSync(path.resolve("public", file))).toBe(true);
    }
    expect(
      resolveCanonicalRedirect(
        new Request("https://74-studio.com/74-studio-label-capabilities-deck.pdf"),
      ),
    ).toBeNull();
    expect(
      resolveCanonicalRedirect(
        new Request("https://74-studio.com/74-studio-agency-capabilities-deck.pdf"),
      ),
    ).toBeNull();
    expect(
      resolveCanonicalRedirect(new Request("https://74-studio.com/74-studio-mutual-nda.pdf")),
    ).toBeNull();
  });
});

describe("GlobalSkeletonLoader", () => {
  it("renders accessible shadcn skeleton placeholders for portfolio, video, and page variants", () => {
    const { rerender } = render(<GlobalSkeletonLoader variant="portfolio" count={3} />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");

    rerender(<GlobalSkeletonLoader variant="video" label="Loading reel" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading reel");

    rerender(<GlobalSkeletonLoader variant="page" label="Loading page" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading page");
  });
});
