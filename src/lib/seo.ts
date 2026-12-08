import heroChrome from "@/assets/hero-chrome.jpg";

/** Preferred public origin. Canonical tags, og:url, sitemap, and structured data use this origin. */
export const SITE_URL = "https://74-studio.com";
export const SITE_NAME = "74 Studio";
export const TWITTER_HANDLE = "@prodby74";
export const DEFAULT_SOCIAL_IMAGE = heroChrome;
export const DEFAULT_SOCIAL_IMAGE_ALT =
  "74 Studio — Independent Creative Production & Video Editing Studio";

export const INDEX_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const NOINDEX_ROBOTS = "noindex, nofollow";

export type SeoPageType = "website" | "article";

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  type?: SeoPageType;
  image?: string | undefined;
  imageAlt?: string | undefined;
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

/** Absolute canonical URL on the preferred non-www origin (74-studio.com). */
export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean === "/" ? "/" : clean.replace(/\/+$/, "")}`;
}

/** Resolves any bundled relative or public path to an absolute HTTPS URL on 74-studio.com. */
export function absoluteAssetUrl(assetPath: string): string {
  if (assetPath.startsWith("https://") || assetPath.startsWith("http://")) return assetPath;
  const clean = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${SITE_URL}${clean}`;
}

/**
 * Generates clean, branded dynamic page titles while keeping long titles compact
 * on word boundaries so search result snippets are not awkwardly truncated.
 */
export function buildTitle(
  rawTitle: string,
  options?: {
    brandSuffix?: string;
    maxLength?: number;
  },
): string {
  const suffix = options?.brandSuffix ?? ` | ${SITE_NAME}`;
  const maxLength = options?.maxLength ?? 60;
  const normalized = rawTitle.trim().replace(/\s+/g, " ");

  const alreadyBranded = /\b74\s*studio\b/i.test(normalized);
  if (alreadyBranded) {
    if (normalized.length <= maxLength) return normalized;
    const words = normalized.split(" ");
    let out = "";
    for (const word of words) {
      const next = out ? `${out} ${word}` : word;
      if (next.length > maxLength - 1) break;
      out = next;
    }
    return out ? `${out}…` : normalized.slice(0, maxLength);
  }

  const budget = maxLength - suffix.length;
  if (normalized.length <= budget) return `${normalized}${suffix}`;

  const words = normalized.split(" ");
  let clipped = "";
  for (const word of words) {
    const next = clipped ? `${clipped} ${word}` : word;
    if (next.length > Math.max(12, budget - 1)) break;
    clipped = next;
  }
  const stem = clipped || normalized.slice(0, Math.max(12, budget - 1)).trim();
  return `${stem}…${suffix}`;
}

/**
 * Validates and resolves OpenGraph / Twitter social sharing images.
 * Skips inline data URIs and falls back to the studio hero card image when missing.
 */
export function resolveSocialImage(
  image?: string | undefined,
  imageAlt?: string | undefined,
): { url: string; alt: string } {
  const usable = image && !image.startsWith("data:") ? image : DEFAULT_SOCIAL_IMAGE;
  return {
    url: absoluteAssetUrl(usable),
    alt: imageAlt ?? DEFAULT_SOCIAL_IMAGE_ALT,
  };
}

/**
 * Builds complete `<head>` metadata: `<title>`, description, robots, OpenGraph,
 * Twitter social cards, canonical URL, and optional JSON-LD structured data.
 */
export function buildSeoMeta(config: SeoConfig) {
  const type = config.type ?? "website";
  const url = canonicalUrl(config.path);
  const social = resolveSocialImage(config.image, config.imageAlt);
  const robots = config.noindex ? NOINDEX_ROBOTS : INDEX_ROBOTS;

  const meta: Array<Record<string, string>> = [
    { title: config.title },
    { name: "description", content: config.description },
    { name: "robots", content: robots },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: config.title },
    { property: "og:description", content: config.description },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:image", content: social.url },
    { property: "og:image:alt", content: social.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: TWITTER_HANDLE },
    { name: "twitter:title", content: config.title },
    { name: "twitter:description", content: config.description },
    { name: "twitter:image", content: social.url },
    { name: "twitter:image:alt", content: social.alt },
  ];

  if (type === "article" && config.publishedTime) {
    meta.push({ property: "article:published_time", content: config.publishedTime });
  }
  if (type === "article" && config.modifiedTime) {
    meta.push({ property: "article:modified_time", content: config.modifiedTime });
  }

  const scripts = config.jsonLd
    ? (Array.isArray(config.jsonLd) ? config.jsonLd : [config.jsonLd]).map((entry) => ({
        type: "application/ld+json",
        children: JSON.stringify(entry),
      }))
    : undefined;

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    ...(scripts ? { scripts } : {}),
  };
}

/** Generates SEO head config and BlogPosting JSON-LD for dynamic blog articles. */
export function dynamicBlogPostSeo(post: {
  slug: string;
  title: string;
  excerpt?: string | null;
  cover_url?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
}) {
  const path = `/blog/${post.slug}`;
  const cover = post.cover_url?.startsWith("https://") ? post.cover_url : undefined;
  const social = resolveSocialImage(cover, `Cover image for ${post.title}`);
  const description = (post.excerpt?.trim() || `${post.title}, an article from 74 Studio.`).slice(
    0,
    160,
  );
  const title = buildTitle(post.title);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || undefined,
    image: social.url,
    ...(post.published_at ? { datePublished: post.published_at } : {}),
    ...(post.updated_at ? { dateModified: post.updated_at } : {}),
    inLanguage: "en",
    mainEntityOfPage: canonicalUrl(path),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return buildSeoMeta({
    title,
    description,
    path,
    type: "article",
    image: cover,
    imageAlt: `Cover image for ${post.title}`,
    publishedTime: post.published_at ?? undefined,
    modifiedTime: post.updated_at ?? undefined,
    jsonLd,
  });
}
