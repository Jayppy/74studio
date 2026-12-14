import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { buildSeoMeta, buildTitle, dynamicBlogPostSeo, resolveSocialImage } from "@/lib/seo";
import { canonicalUrl, pageHead } from "@/lib/site";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";
import { Route as HomeRoute } from "@/routes/index";
import { Route as VideoEditingRoute } from "@/routes/video-editing";
import { Route as PricingRoute } from "@/routes/pricing";
import { Route as MusicVideosRoute } from "@/routes/music-videos";
import { Route as MusicVisualsRoute } from "@/routes/music-visuals";
import { Route as ReleaseArtworkRoute } from "@/routes/release-artwork";
import { Route as LabelsRoute } from "@/routes/for-labels-and-management";
import { Route as AgenciesRoute } from "@/routes/creative-production-partner";
import { Route as CoverArtRoute } from "@/routes/album-cover-artwork";
import { Route as SinglePromoRoute } from "@/routes/single-release-promo";
import { Route as PortfolioRoute } from "@/routes/portfolio";
import { Route as ShowreelRoute } from "@/routes/showreel";
import { Route as AboutRoute } from "@/routes/about";
import { Route as BlogRoute } from "@/routes/blog.index";
import { Route as ContactRoute } from "@/routes/contact";
import { Route as TermsRoute } from "@/routes/terms";
import { Route as PrivacyRoute } from "@/routes/privacy";

const router = () => createRouter({ routeTree, context: { queryClient: new QueryClient() } });

describe("SEO rules", () => {
  it("canonical URLs use the preferred non-www 74-studio.com domain", () => {
    expect(canonicalUrl("/")).toBe("https://74-studio.com/");
    expect(canonicalUrl("/music-videos")).toBe("https://74-studio.com/music-videos");
    const head = pageHead("T", "D", "/about");
    expect(head.links).toEqual([{ rel: "canonical", href: "https://74-studio.com/about" }]);
    expect(head.meta).toContainEqual({
      property: "og:url",
      content: "https://74-studio.com/about",
    });
  });

  it("pageHead always includes social preview images, robots directive, and optional JSON-LD", () => {
    const head = pageHead("Studio Title", "Studio description copy", "/pricing", "website", {
      jsonLd: { "@context": "https://schema.org", "@type": "WebPage", name: "Pricing" },
    });
    expect(
      head.meta.some(
        (m) => m.property === "og:image" && m.content.startsWith("https://74-studio.com/"),
      ),
    ).toBe(true);
    expect(
      head.meta.some(
        (m) => m.name === "twitter:image" && m.content.startsWith("https://74-studio.com/"),
      ),
    ).toBe(true);
    expect(head.meta.some((m) => m.name === "robots" && m.content.includes("index, follow"))).toBe(
      true,
    );
    expect(head.scripts?.some((s) => s.type === "application/ld+json")).toBe(true);
  });

  it("pageHead skips data URIs for og:image and falls back to an HTTPS asset URL", () => {
    const head = pageHead("Article", "Excerpt", "/blog/test", "article", {
      image: "data:image/webp;base64,AAAA",
    });
    const ogImg = head.meta.find((m) => m.property === "og:image");
    expect(ogImg?.content.startsWith("https://74-studio.com/")).toBe(true);
  });

  it("sitemap lists every public page and no private ones", () => {
    const paths = sitemapStaticPaths(router());
    expect(paths).toEqual(
      [
        "/",
        "/about",
        "/album-cover-artwork",
        "/blog",
        "/contact",
        "/creative-production-partner",
        "/for-labels-and-management",
        "/music-videos",
        "/music-visuals",
        "/portfolio",
        "/pricing",
        "/privacy",
        "/release-artwork",
        "/showreel",
        "/single-release-promo",
        "/terms",
        "/video-editing",
      ].sort(),
    );
    expect(paths).not.toContain("/admin");
    expect(paths).not.toContain("/auth");
  });

  it("sitemap URLs are absolute https non-www URLs", () => {
    const xml = sitemapXML("https://74-studio.com/", [{ path: "/" }, { path: "/portfolio" }]);
    expect(xml).toContain("<loc>https://74-studio.com/</loc>");
    expect(xml).toContain("<loc>https://74-studio.com/portfolio</loc>");
  });
});

describe("preferred domain and social preview hygiene", () => {
  it("homepage canonical is https://74-studio.com/ with no www anywhere", () => {
    const head = pageHead("T", "D", "/");
    expect(head.links).toEqual([{ rel: "canonical", href: "https://74-studio.com/" }]);
    expect(head.meta).toContainEqual({ property: "og:url", content: "https://74-studio.com/" });
    expect(JSON.stringify(head)).not.toContain("www.");
  });

  it("homepage and pricing link previews lead with creative production & editing, not AI music video", () => {
    const homeHead = HomeRoute.options.head!({} as never);
    const homeDesc = homeHead?.meta?.find((m) => m && "name" in m && m.name === "description");
    expect(homeDesc && "content" in homeDesc ? homeDesc.content.toLowerCase() : "").not.toContain(
      "ai music video",
    );

    const pricingHead = PricingRoute.options.head!({} as never);
    const pricingDesc = pricingHead?.meta?.find(
      (m) => m && "name" in m && m.name === "description",
    );
    expect(
      pricingDesc && "content" in pricingDesc ? pricingDesc.content.toLowerCase() : "",
    ).not.toMatch(/transparent pricing for ai/i);
  });

  it("every public route meets SEO title (30-60) and description (120-160) guidelines", () => {
    const publicRoutes = [
      HomeRoute,
      VideoEditingRoute,
      PricingRoute,
      MusicVideosRoute,
      MusicVisualsRoute,
      ReleaseArtworkRoute,
      LabelsRoute,
      AgenciesRoute,
      CoverArtRoute,
      SinglePromoRoute,
      PortfolioRoute,
      ShowreelRoute,
      AboutRoute,
      BlogRoute,
      ContactRoute,
      TermsRoute,
      PrivacyRoute,
    ];
    for (const r of publicRoutes) {
      const head = r.options.head!({} as never);
      const title = head?.meta?.find((m) => m && "title" in m) as { title?: string } | undefined;
      const desc = head?.meta?.find((m) => m && "name" in m && m.name === "description") as
        { content?: string } | undefined;
      expect(title?.title?.length ?? 0).toBeGreaterThanOrEqual(30);
      expect(title?.title?.length ?? 0).toBeLessThanOrEqual(60);
      expect(desc?.content?.length ?? 0).toBeGreaterThanOrEqual(120);
      expect(desc?.content?.length ?? 0).toBeLessThanOrEqual(160);
      expect(head?.scripts?.some((s) => s.type === "application/ld+json")).toBe(true);
    }
  });
});

describe("src/lib/seo module", () => {
  it("buildTitle appends 74 Studio suffix and caps overly long dynamic titles", () => {
    expect(buildTitle("Video Editing")).toBe("Video Editing | 74 Studio");
    expect(buildTitle("Portfolio | 74 Studio")).toBe("Portfolio | 74 Studio");
    const long = buildTitle(
      "How To Maximize First Week Streams Using Spotify Canvas And Short Form Video Edits",
    );
    expect(long.length).toBeLessThanOrEqual(60);
    expect(long.endsWith("| 74 Studio")).toBe(true);
  });

  it("resolveSocialImage upgrades relative assets and drops data URIs", () => {
    expect(resolveSocialImage("/portfolio-thumbs/studio-commentary-cut.jpg").url).toBe(
      "https://74-studio.com/portfolio-thumbs/studio-commentary-cut.jpg",
    );
    expect(
      resolveSocialImage("data:image/png;base64,ABC").url.startsWith("https://74-studio.com/"),
    ).toBe(true);
  });

  it("dynamicBlogPostSeo emits OpenGraph, article timestamps, canonical, and JSON-LD", () => {
    const head = dynamicBlogPostSeo({
      slug: "editing-workflow-guide",
      title: "High-Retention YouTube Editing Workflow",
      excerpt: "Practical pacing, B-roll structure and sound polish for creators.",
      published_at: "2026-12-01T10:00:00Z",
      updated_at: "2026-12-02T12:00:00Z",
    });
    expect(head.links).toEqual([
      { rel: "canonical", href: "https://74-studio.com/blog/editing-workflow-guide" },
    ]);
    expect(head.meta).toContainEqual({
      property: "article:published_time",
      content: "2026-12-01T10:00:00Z",
    });
    expect(head.meta).toContainEqual({ property: "og:site_name", content: "74 Studio" });
    expect(
      buildSeoMeta({
        title: "Missing Page",
        description: "Missing",
        path: "/missing",
        noindex: true,
      }).meta,
    ).toContainEqual({ name: "robots", content: "noindex, nofollow" });
  });
});
