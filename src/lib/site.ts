import {
  absoluteAssetUrl,
  buildSeoMeta,
  canonicalUrl,
  DEFAULT_SOCIAL_IMAGE,
  DEFAULT_SOCIAL_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const STUDIO_EMAIL = "inquire@74-studio.com";

export {
  absoluteAssetUrl,
  canonicalUrl,
  DEFAULT_SOCIAL_IMAGE,
  DEFAULT_SOCIAL_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
};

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
  return buildSeoMeta({
    title,
    description,
    path,
    type,
    image: options?.image,
    imageAlt: options?.imageAlt,
    jsonLd: options?.jsonLd,
  });
}

/** Festive season: shows the Santa hat overlay on the logo. Set to false to restore the normal logo. */
export const FESTIVE_LOGO = true;
