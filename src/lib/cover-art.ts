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
    id: "innsmouth-release-cover",
    title: "Midnight Pier Cover Art",
    client: "Release Key Visual",
    medium: "Digital Illustration · Non-AI",
    imageUrl: "/portfolio-cover-art/innsmouth-release-cover.jpg",
    notes:
      "Hand-drawn atmospheric narrative cover illustration built with ink linework, dramatic moonlight and custom colour grading.",
    aspectRatio: "portrait",
    visible: true,
    position: 0,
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
    position: 1,
  },
  {
    id: "harbor-portrait-cover",
    title: "Harbor Mariner Cover",
    client: "Editorial Release Art",
    medium: "Digital Illustration · Non-AI",
    imageUrl: "/portfolio-cover-art/harbor-portrait-cover.jpg",
    notes:
      "Warm sunset waterfront character illustration crafted by hand for release packaging and promotional visuals.",
    aspectRatio: "portrait",
    visible: true,
    position: 2,
  },
  {
    id: "fern-character-sheet",
    title: "Fern Character Design Sheet",
    client: "74 STUDIO Visual Dev",
    medium: "2D Character Sheet · Non-AI",
    imageUrl: "/portfolio-cover-art/edition-artwork-03.jpg",
    notes:
      "Original multi-angle character turnaround sheet with expression studies and dedicated palette direction.",
    aspectRatio: "landscape",
    visible: true,
    position: 3,
  },
  {
    id: "jakal-character-sheet",
    title: "Jakal Character Turnaround",
    client: "74 STUDIO Visual Dev",
    medium: "2D Character Sheet · Non-AI",
    imageUrl: "/portfolio-cover-art/edition-artwork-04.jpg",
    notes:
      "Full front, side and rear illustrated character sheet developed from hand-drawn sketch through colour finishing.",
    aspectRatio: "landscape",
    visible: true,
    position: 4,
  },
  {
    id: "sylvan-sculpt-study",
    title: "Sylvan Character Sculpt",
    client: "74 STUDIO 3D Concept",
    medium: "3D Sculpt Study · Non-AI",
    imageUrl: "/portfolio-cover-art/sculpt-concept-study-01.jpg",
    notes:
      "High-detail monochrome 3D bust study showcasing organic silhouette design, botanical ornamentation and studio clay lighting.",
    aspectRatio: "landscape",
    visible: true,
    position: 5,
  },
  {
    id: "corsair-sculpt-study",
    title: "Corsair Character Sculpt",
    client: "74 STUDIO 3D Concept",
    medium: "3D Sculpt Study · Non-AI",
    imageUrl: "/portfolio-cover-art/sculpt-concept-study-02.jpg",
    notes:
      "Three-angle sculpted character turnaround highlighting textured beard sculpting, costume folds and moody rim lighting.",
    aspectRatio: "landscape",
    visible: true,
    position: 6,
  },
  {
    id: "horned-keeper-sculpt",
    title: "Horned Keeper Sculpt",
    client: "74 STUDIO 3D Concept",
    medium: "3D Sculpt Study · Non-AI",
    imageUrl: "/portfolio-cover-art/sculpt-concept-study-03.jpg",
    notes:
      "Monochrome 3D fantasy concept bust study featuring layered braided hair, textured horn forms and three-quarter turnaround views.",
    aspectRatio: "landscape",
    visible: true,
    position: 7,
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
