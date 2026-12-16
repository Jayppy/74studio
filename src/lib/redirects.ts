import { SITE_URL } from "@/lib/seo";

const LEGACY_REDIRECTS: Record<string, string> = {
  "/home": "/",
  "/index": "/",
  "/index.html": "/",
  "/services": "/",
  "/our-services": "/",
  "/work": "/portfolio",
  "/works": "/portfolio",
  "/projects": "/portfolio",
  "/selected-works": "/portfolio",
  "/reel": "/showreel",
  "/music-showreel": "/showreel",
  "/editing": "/video-editing",
  "/edits": "/video-editing",
  "/video-editing-services": "/video-editing",
  "/music-video": "/music-videos",
  "/music_videos": "/music-videos",
  "/2d-animation": "/music-videos",
  "/3d-music-videos": "/music-videos",
  "/visualizers": "/music-visuals",
  "/visualizer": "/music-visuals",
  "/music-visual": "/music-visuals",
  "/lyric-videos": "/music-visuals",
  "/album-cover": "/album-cover-artwork",
  "/album-covers": "/album-cover-artwork",
  "/cover-art": "/album-cover-artwork",
  "/artwork": "/album-cover-artwork",
  "/single-release": "/single-release-promo",
  "/single-promo": "/single-release-promo",
  "/release-promo": "/single-release-promo",
  "/ugc-ads": "/video-editing",
  "/ugc": "/video-editing",
  "/ads": "/video-editing",
  "/product-ads": "/video-editing",
  "/ugc_ads": "/video-editing",
  "/rates": "/pricing",
  "/packages": "/pricing",
  "/estimate": "/pricing",
  "/calculator": "/pricing",
  "/planner": "/pricing",
  "/articles": "/blog",
  "/posts": "/blog",
  "/journal": "/blog",
  "/enquire": "/contact",
  "/inquiry": "/contact",
  "/inquire": "/contact",
  "/book": "/contact",
  "/labels": "/for-labels-and-management",
  "/for-labels": "/for-labels-and-management",
  "/management": "/for-labels-and-management",
  "/agencies": "/creative-production-partner",
  "/for-agencies": "/creative-production-partner",
  "/partners": "/creative-production-partner",
};

const CANONICAL_HTML_STRIPPABLE = new Set([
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
  "/release-artwork",
  "/showreel",
  "/single-release-promo",
  "/video-editing",
]);

const BYPASS_PREFIXES = [
  "/_serverFn",
  "/api/",
  "/assets/",
  "/cdn-cgi/",
  "/portfolio-thumbs/",
  "/portfolio-videos/",
];

const BYPASS_EXACT = new Set([
  "/favicon.ico",
  "/favicon.png",
  "/apple-touch-icon.png",
  "/robots.txt",
  "/llms.txt",
  "/sitemap.xml",
  "/74-studio-label-capabilities-deck.pdf",
  "/74-studio-agency-capabilities-deck.pdf",
  "/74-studio-mutual-nda.pdf",
]);

/**
 * Returns a 301 Permanent Redirect for legacy 404 aliases, trailing slashes on
 * non-root routes, `.html` extensions, or `www.` canonicalization requests.
 * Unknown URLs return null so SSR responds with a genuine 404 (not a Soft 404).
 */
export function resolveCanonicalRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }

  const { pathname, search, hostname } = url;
  if (BYPASS_EXACT.has(pathname) || BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const isWwwHost = hostname.toLowerCase() === "www.74-studio.com";
  let targetPath = pathname;
  let changedPath = false;

  // Normalize trailing slash on non-root paths cleanly with 301 instead of temporary 307.
  if (targetPath.length > 1 && targetPath.endsWith("/")) {
    targetPath = targetPath.replace(/\/+$/, "") || "/";
    changedPath = true;
  }

  const lower = targetPath.toLowerCase();
  const legacyTarget = LEGACY_REDIRECTS[lower];
  if (legacyTarget) {
    targetPath = legacyTarget;
    changedPath = true;
  } else if (lower.endsWith(".html")) {
    const withoutExt = lower.slice(0, -5) || "/";
    if (withoutExt === "/index") {
      targetPath = "/";
      changedPath = true;
    } else if (CANONICAL_HTML_STRIPPABLE.has(withoutExt)) {
      targetPath = withoutExt;
      changedPath = true;
    } else if (LEGACY_REDIRECTS[withoutExt]) {
      targetPath = LEGACY_REDIRECTS[withoutExt];
      changedPath = true;
    }
  }

  if (!isWwwHost && !changedPath) return null;

  const destination = isWwwHost
    ? `${SITE_URL}${targetPath}${search}`
    : `${url.origin}${targetPath}${search}`;

  return new Response(null, {
    status: 301,
    headers: {
      Location: destination,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
