import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  INITIAL_COVER_ART,
  coverArtInputSchema,
  coverArtToProject,
  isSafeCoverArtImageUrl,
  normalizeCoverArt,
  parseCoverArtSetting,
} from "@/lib/cover-art";

describe("cover-art catalog", () => {
  it("ships 5 seeded human-designed album cover artworks with existing local files", () => {
    expect(INITIAL_COVER_ART).toHaveLength(5);
    expect(INITIAL_COVER_ART.map((i) => i.id)).toEqual([
      "strange-5s-top-villain",
      "kira-rizavi-hit-it-4-free",
      "chessanzo-you-feel",
      "innsmouth-release-cover",
      "nocturne-character-cover",
    ]);
    for (const item of INITIAL_COVER_ART) {
      expect(item.visible).toBe(true);
      expect(item.imageUrl.startsWith("/portfolio-cover-art/")).toBe(true);
      const diskPath = path.resolve("public", item.imageUrl.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
    }
  });

  it("validates safe artwork URLs and rejects unsafe schemes", () => {
    expect(isSafeCoverArtImageUrl("/portfolio-cover-art/innsmouth-release-cover.jpg")).toBe(true);
    expect(isSafeCoverArtImageUrl("https://cdn.example.com/art.webp")).toBe(true);
    expect(isSafeCoverArtImageUrl("data:image/png;base64,iVBORw0KGgo=")).toBe(true);

    expect(isSafeCoverArtImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeCoverArtImageUrl("//evil.example/art.png")).toBe(false);
    expect(isSafeCoverArtImageUrl("data:text/html;base64,PHNjcmlwdD4=")).toBe(false);

    const parsed = coverArtInputSchema.safeParse({
      title: "Test Art",
      client: "Artist",
      medium: "Digital Illustration",
      imageUrl: "javascript:alert(1)",
    });
    expect(parsed.success).toBe(false);
  });

  it("falls back gracefully on corrupt JSON and sorts persisted items by position", () => {
    expect(parseCoverArtSetting(null)).toHaveLength(INITIAL_COVER_ART.length);
    expect(parseCoverArtSetting("not-valid-json")).toHaveLength(INITIAL_COVER_ART.length);

    const normalized = normalizeCoverArt([
      {
        id: "second",
        title: "Second Piece",
        imageUrl: "/portfolio-cover-art/nocturne-character-cover.jpg",
        position: 5,
      },
      {
        id: "first",
        title: "First Piece",
        imageUrl: "/portfolio-cover-art/innsmouth-release-cover.jpg",
        position: 1,
        visible: false,
      },
    ]);

    expect(normalized.map((i) => i.id)).toEqual(["first", "second"]);
    expect(normalized[0]?.visible).toBe(false);
    expect(normalized.map((i) => i.position)).toEqual([0, 1]);
  });

  it("maps CoverArtItem to artwork Project cleanly", () => {
    const first = INITIAL_COVER_ART[0]!;
    const project = coverArtToProject(first);
    expect(project.category).toBe("CoverArt");
    expect(project.source).toBe("artwork");
    expect(project.artworkUrl).toBe(first.imageUrl);
    expect(project.vertical).toBe(false);
    expect(project.format).toBe("1:1 Release Cover");

    const portrait = INITIAL_COVER_ART[3]!;
    expect(coverArtToProject(portrait).vertical).toBe(true);
  });
});
