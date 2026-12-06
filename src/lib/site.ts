import heroChrome from "@/assets/hero-chrome.jpg";

export const STUDIO_EMAIL = "inquire@74-studio.com";

/** Preferred public origin. Canonical tags, og:url, the sitemap and structured data all use it. */
export const SITE_URL = "https://74-studio.com";
export const SITE_NAME = "74 Studio";
export const DEFAULT_SOCIAL_IMAGE = heroChrome;
export const DEFAULT_SOCIAL_IMAGE_ALT =
  "74 Studio — Independent Creative Production & Video Editing Studio";

/** Discord server where visitors chat with the team about their projects. */
export const DISCORD_URL = "https://discord.gg/XDCjD8Xu6V";

export const SOCIALS = [
  { label: "YouTube", href: "https://youtube.com/@prodby74" },
  { label: "Instagram", href: "https://www.instagram.com/prod.by.74" },
  { label: "X (Twitter)", href: "https://x.com/prodby74" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/prodby74" },
  { label: "Discord", href: DISCORD_URL },
] as const;

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/music-videos", label: "Music Videos" },
  { to: "/video-editing", label: "Video Editing" },
  { to: "/ugc-ads", label: "UGC & Product Ads" },
  { to: "/pricing", label: "Pricing" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

export const SERVICES = [
  "AI Music Video",
  "2D Animation",
  "3D Music Video",
  "Lyric Video",
  "Music Visualizer",
  "Short-Form/Long-Form Editing",
  "UGC/Product Ads",
  "Album Cover Artwork (Non-AI / Human-Designed)",
  "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
  "Complete Single Release Promotion",
  "Custom Project",
] as const;

/** Absolute canonical URL for a site path, always on the preferred non-www origin (74-studio.com). */
export function canonicalUrl(path: string) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean === "/" ? "/" : clean.replace(/\/+$/, "")}`;
}

export function absoluteAssetUrl(assetPath: string) {
  if (assetPath.startsWith("https://") || assetPath.startsWith("http://")) return assetPath;
  const clean = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${SITE_URL}${clean}`;
}

export function pageHead(
  title: string,
  description: string,
  path: string,
  type: "website" | "article" = "website",
  options?: {
    image?: string | undefined;
    imageAlt?: string | undefined;
    jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  },
) {
  const url = canonicalUrl(path);
  const rawImage =
    options?.image && !options.image.startsWith("data:") ? options.image : DEFAULT_SOCIAL_IMAGE;
  const image = absoluteAssetUrl(rawImage);
  const imageAlt = options?.imageAlt ?? DEFAULT_SOCIAL_IMAGE_ALT;
  const scripts = options?.jsonLd
    ? (Array.isArray(options.jsonLd) ? options.jsonLd : [options.jsonLd]).map((entry) => ({
        type: "application/ld+json",
        children: JSON.stringify(entry),
      }))
    : undefined;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt },
    ],
    links: [{ rel: "canonical", href: url }],
    ...(scripts ? { scripts } : {}),
  };
}

/** Festive season: shows the Santa hat overlay on the logo. Set to false to restore the normal logo. */
export const FESTIVE_LOGO = true;
