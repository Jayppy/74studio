import { z } from "zod";
import type { Project } from "@/lib/portfolio";

export const COVER_ART_SETTINGS_KEY = "portfolio_cover_art";

export type CoverArtAspect = "square" | "portrait" | "landscape";

export type CoverArtItem = {
  id: string;
  title: string;
  client: string;
  medium: string;
  imageUrl: string;
  notes?: string;
  aspectRatio?: CoverArtAspect;
  visible: boolean;
  position: number;
};

export function isSafeCoverArtImageUrl(url: string | undefined | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) return true;
  if (/^\/(?!\/)[^\s]+$/.test(trimmed)) return true;
  if (/^data:image\/(?:jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  return false;
}

export const coverArtInputSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1, "Enter an artwork title").max(140),
  client: z.string().trim().max(140).default("74 STUDIO"),
  medium: z.string().trim().max(140).default("Digital Illustration · Non-AI"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Upload an image or provide an artwork image URL")
    .max(800_000)
    .refine(
      (val) => isSafeCoverArtImageUrl(val),
      "Artwork image must be a valid upload, /portfolio-cover-art/ asset path, or https:// image URL",
    ),
  notes: z.string().trim().max(600).optional(),
  aspectRatio: z.enum(["square", "portrait", "landscape"]).optional(),
  visible: z.boolean().default(true),
});

export type CoverArtInput = z.infer<typeof coverArtInputSchema>;

export const INITIAL_COVER_ART: CoverArtItem[] = [
  {
    id: "strange-5s-top-villain",
    title: "Strange 5s — Top Villain",
    client: "Top Villain",
    medium: "Album Cover Design · Non-AI",
    imageUrl: "/portfolio-cover-art/strange-5s-top-villain.jpg",
    notes:
      "Surreal dark-collage hip-hop cover art pairing custom brush lettering, starfield grain, and layered portrait compositing.",
    aspectRatio: "square",
    visible: true,
    position: 0,
  },
  {
    id: "kira-rizavi-hit-it-4-free",
    title: "Kira Rizavi — Hit It 4 Free",
    client: "Kira Rizavi",
    medium: "Single Cover Design · Non-AI",
    imageUrl: "/portfolio-cover-art/kira-rizavi-hit-it-4-free.jpg",
    notes:
      "Editorial golden-hour portrait cover artwork with custom serif title treatment crafted for streaming release packaging.",
    aspectRatio: "square",
    visible: true,
    position: 1,
  },
  {
    id: "chessanzo-you-feel",
    title: "Chessanzo — You Feel",
    client: "Chessanzo",
    medium: "Single Cover Design · Non-AI",
    imageUrl: "/portfolio-cover-art/chessanzo-you-feel.jpg",
    notes:
      "Surreal botanical collage cover art blending watercolour sky textures, floral cut-outs, and crisp minimalist typography.",
    aspectRatio: "square",
    visible: true,
    position: 2,
  },
  {
    id: "innsmouth-release-cover",
    title: "Midnight Pier Cover Art",
    client: "Release Key Visual",
    medium: "Digital Illustration · Non-AI",
    imageUrl: "/portfolio-cover-art/innsmouth-release-cover.jpg",
    notes:
      "Hand-drawn atmospheric narrative cover illustration built with ink linework, dramatic moonlight and custom colour grading.",
    aspectRatio: "portrait",
    visible: true,
    position: 3,
  },
  {
    id: "nocturne-character-cover",
    title: "Nocturne Lounge Portrait",
    client: "Character Single Art",
    medium: "Digital Illustration · Non-AI",
    imageUrl: "/portfolio-cover-art/nocturne-character-cover.jpg",
    notes:
      "Expressive noir character key visual pairing warm amber textures with sharp editorial ink shading.",
    aspectRatio: "portrait",
    visible: true,
    position: 4,
  },
];

export function normalizeCoverArt(rawList: unknown): CoverArtItem[] {
  if (!Array.isArray(rawList)) return [...INITIAL_COVER_ART];
  if (rawList.length === 0) return [];
  const valid: CoverArtItem[] = [];
  rawList.forEach((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return;
    const obj = item as Record<string, unknown>;
    const title = typeof obj["title"] === "string" ? obj["title"].trim() : "";
    const rawUrl = typeof obj["imageUrl"] === "string" ? obj["imageUrl"].trim() : "";
    if (!title || !isSafeCoverArtImageUrl(rawUrl)) return;

    const id =
      typeof obj["id"] === "string" && obj["id"].trim()
        ? obj["id"].trim().slice(0, 80)
        : `cover-${index + 1}`;
    const client =
      typeof obj["client"] === "string" && obj["client"].trim()
        ? obj["client"].trim().slice(0, 140)
        : "74 STUDIO";
    const medium =
      typeof obj["medium"] === "string" && obj["medium"].trim()
        ? obj["medium"].trim().slice(0, 140)
        : "Digital Illustration · Non-AI";
    const notes =
      typeof obj["notes"] === "string" && obj["notes"].trim()
        ? obj["notes"].trim().slice(0, 600)
        : undefined;
    const rawAspect = obj["aspectRatio"];
    const aspectRatio: CoverArtAspect | undefined =
      rawAspect === "square" || rawAspect === "portrait" || rawAspect === "landscape"
        ? rawAspect
        : undefined;
    const visible = typeof obj["visible"] === "boolean" ? obj["visible"] : true;
    const position =
      typeof obj["position"] === "number" && Number.isFinite(obj["position"])
        ? obj["position"]
        : index;

    valid.push({
      id,
      title: title.slice(0, 140),
      client,
      medium,
      imageUrl: rawUrl,
      ...(notes ? { notes } : {}),
      ...(aspectRatio ? { aspectRatio } : {}),
      visible,
      position,
    });
  });

  if (!valid.length) return [...INITIAL_COVER_ART];
  return valid
    .sort((a, b) => a.position - b.position)
    .map((item, idx) => ({ ...item, position: idx }));
}

export function parseCoverArtSetting(rawJson: string | null | undefined): CoverArtItem[] {
  if (!rawJson) return [...INITIAL_COVER_ART];
  try {
    const parsed: unknown = JSON.parse(rawJson);
    return normalizeCoverArt(parsed);
  } catch {
    return [...INITIAL_COVER_ART];
  }
}

export function coverArtToProject(item: CoverArtItem): Project {
  const isPortrait = item.aspectRatio === "portrait";
  return {
    id: `art-${item.id}`,
    title: item.title,
    client: item.client || "74 STUDIO",
    category: "CoverArt",
    source: "artwork",
    videoId: item.id,
    artworkUrl: item.imageUrl,
    medium: item.medium,
    vertical: isPortrait,
    ...(item.notes ? { blurb: item.notes } : {}),
    techniques: `${item.medium} · 100% Human-Designed`,
    format:
      item.aspectRatio === "portrait"
        ? "Portrait Artwork"
        : item.aspectRatio === "square"
          ? "1:1 Release Cover"
          : "Landscape Artwork",
  };
}
