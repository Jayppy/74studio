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
  { to: "/pricing", label: "Pricing" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/showreel", label: "Showreel" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

export type HeaderDropdownItem = {
  label: string;
  detail: string;
  to:
    | "/music-videos"
    | "/music-visuals"
    | "/release-artwork"
    | "/album-cover-artwork"
    | "/single-release-promo"
    | "/video-editing"
    | "/for-labels-and-management"
    | "/creative-production-partner"
    | "/about"
    | "/contact";
  hash?: string;
  search?: Record<string, string>;
};

export type HeaderNavEntry =
  | { type: "link"; to: "/" | "/portfolio" | "/pricing" | "/about"; label: string }
  | {
      type: "dropdown";
      id: "services" | "partners";
      label: string;
      items: readonly HeaderDropdownItem[];
    };

export const HEADER_NAV: readonly HeaderNavEntry[] = [
  { type: "link", to: "/", label: "Home" },
  {
    type: "dropdown",
    id: "services",
    label: "Services",
    items: [
      {
        label: "Music Videos",
        detail: "Filming, creative direction, 2D/3D & post-production",
        to: "/music-videos",
      },
      {
        label: "Music Visualizers & Lyric",
        detail: "Designed visualizers, Canvas loops & lyric motion",
        to: "/music-visuals",
      },
      {
        label: "Release Artwork",
        detail: "100% human-designed single, EP & album covers",
        to: "/release-artwork",
      },
      {
        label: "Single Release Suite",
        detail: "Cover art, music video & promotional cut-downs",
        to: "/single-release-promo",
      },
      {
        label: "Video Editing",
        detail: "Supplied-footage cutting, colour & finishing",
        to: "/video-editing",
      },
    ],
  },
  {
    type: "dropdown",
    id: "partners",
    label: "Partners",
    items: [
      {
        label: "For Labels & Management",
        detail: "Multi-artist release calendars & confidential delivery",
        to: "/for-labels-and-management",
      },
      {
        label: "For Agencies",
        detail: "External music video, motion & campaign support",
        to: "/creative-production-partner",
      },
    ],
  },
  { type: "link", to: "/portfolio", label: "Portfolio" },
  { type: "link", to: "/pricing", label: "Pricing" },
  { type: "link", to: "/about", label: "About" },
] as const;

export const SERVICES = [
  "Music Video Shoot (On-Location Filming)",
  "Full Music Video Production (Direction + Filming + Post)",
  "Creative Direction & Production Planning",
  "Music Video Production + Promotional Content",
  "AI Music Video",
  "2D Animation",
  "3D Music Video",
  "Lyric Video",
  "Music Visualizer",
  "Short-Form/Long-Form Editing",
  "Album Cover Artwork (Non-AI / Human-Designed)",
  "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
  "Complete Single Release Promotion",
  "Label / Management Multi-Artist Partnership",
  "Agency Production Partner Inquiry",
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
