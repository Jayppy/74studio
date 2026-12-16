import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coverArtToProject, INITIAL_COVER_ART } from "@/lib/cover-art";
import {
  byCategory,
  EDITING_NICHES,
  embedUrl,
  HOME_EDITING_SLUGS,
  HOME_MUSIC_TABS,
  homeMusicShowcaseProjects,
  homeSelectedWorks,
  homeShowcaseProjects,
  matchesMusicShowcaseTab,
  matchesOriginFilter,
  matchesShowcaseTab,
  projectOriginBadge,
  projectRoleLabel,
  PROJECTS,
  SHOWCASE_TABS,
  SHOWREEL_TRACKS,
  STUDIO_SHOWREEL,
  thumbUrl,
} from "@/lib/portfolio";

const FOLDER_ORDER = [
  "1H2ZflNjzIby1v8nmuAMYuNzqQG78NvNz",
  "1mILDFDWrzQKWi_mLFQItUHfPlIbEDDqz",
  "11WlXkJuE5jWgC_Ob1I38R3IubIBs2UP5",
  "1bDLQPE8_Dlm1SXdQGKprmqS2G5oIETGl",
  "1OD1-xp7GvFcey68WOLOjsY0b-dCJAM0T",
  "1v7X-57LmZgb98f_b4lk1PXEpuTK6FRIR",
  "1Qloh4FPUV4R_fAah3If17yjzHgr4PXpU",
  "17bAe16n5l_cdXh8rUTxZIcrit9A7NPMA",
  "1VweRgOeq-eH4xcBwuPYukKLopyIT0wms",
  "1DsWThcdNuALSirXTErgPByuWe6f1CmvX",
  "1V4vzxLwsDF3VQPfXY68WrZHDLhl6dtzQ",
  "1A18q9DrOZP6RTpr72VKYzvcHJhaeVhz2",
  "1fs1cjjHNoj0JpKIFVWTlG6gmJM_NhUtw",
  "1GiA_H2fHkTdGUhUxBLkVFddclUAahqZF",
  "1W9ScQJBCW7kWwLcjo_l7Qt2vR5Pri8YN",
];

describe("home Selected works", () => {
  it("leads with 5 featured video editing projects followed by the 15 chosen selected reels in order", () => {
    expect(homeSelectedWorks().map((p) => p.videoId)).toEqual([
      ...HOME_EDITING_SLUGS,
      ...FOLDER_ORDER,
    ]);
  });

  it("curates a music-only homepage showcase excluding non-music niches and UGC ads", () => {
    const coverArtProjects = INITIAL_COVER_ART.map(coverArtToProject);
    const musicHome = homeMusicShowcaseProjects(coverArtProjects);

    expect(musicHome[0]?.videoId).toBe(STUDIO_SHOWREEL.videoId);
    expect(PROJECTS.some((p) => (p.category as string) === "UGC")).toBe(false);
    expect(musicHome.some((p) => (p.category as string) === "UGC")).toBe(false);
    expect(
      musicHome.some(
        (p) => p.editType === "Gaming" || p.editType === "Podcast" || p.editType === "YouTube",
      ),
    ).toBe(false);

    for (const tab of HOME_MUSIC_TABS) {
      expect(musicHome.filter((p) => matchesMusicShowcaseTab(p, tab)).length).toBeGreaterThan(0);
    }
  });

  it("populates every unified showcase tab on both Homepage and Portfolio", () => {
    const coverArtProjects = INITIAL_COVER_ART.map(coverArtToProject);
    const homeItems = homeShowcaseProjects(coverArtProjects);
    const portfolioItems = [...PROJECTS, ...coverArtProjects];

    expect(SHOWCASE_TABS).toEqual([
      "All",
      "Music Video Production",
      "Music Video Editing & Post",
      "Creative Direction",
      "Animation & Motion Graphics",
      "Release Visual Identity",
      "Promotional Video Content",
    ]);

    for (const p of portfolioItems) {
      const role = projectRoleLabel(p);
      expect(role).toContain("Role:");
      expect(role).not.toMatch(/local production partner/i);
    }

    for (const tab of SHOWCASE_TABS) {
      expect(homeItems.filter((p) => matchesShowcaseTab(p, tab)).length).toBeGreaterThan(0);
      expect(portfolioItems.filter((p) => matchesShowcaseTab(p, tab)).length).toBeGreaterThan(0);
    }

    expect(
      portfolioItems.filter((p) => matchesOriginFilter(p, "Commissioned")).length,
    ).toBeGreaterThan(0);
    expect(portfolioItems.filter((p) => matchesOriginFilter(p, "Concept")).length).toBeGreaterThan(
      0,
    );
    expect(projectOriginBadge(STUDIO_SHOWREEL)).toBe("Music Showreel");

    expect(homeItems[0]?.videoId).toBe(STUDIO_SHOWREEL.videoId);
    expect(portfolioItems[0]?.videoId).toBe(STUDIO_SHOWREEL.videoId);
    expect(SHOWREEL_TRACKS).toHaveLength(5);
    expect(SHOWREEL_TRACKS.map((t) => t.videoId)).toEqual([
      "1VweRgOeq-eH4xcBwuPYukKLopyIT0wms",
      "17bAe16n5l_cdXh8rUTxZIcrit9A7NPMA",
      "1OD1-xp7GvFcey68WOLOjsY0b-dCJAM0T",
      "1bDLQPE8_Dlm1SXdQGKprmqS2G5oIETGl",
      "11WlXkJuE5jWgC_Ob1I38R3IubIBs2UP5",
    ]);

    const velvet = PROJECTS.find((p) => p.videoId === "11WlXkJuE5jWgC_Ob1I38R3IubIBs2UP5");
    expect(velvet?.category).toBe("LiveAction");
    expect(velvet?.title).not.toMatch(/\bAI\b/i);

    const midnight = PROJECTS.find((p) => p.videoId === "1bDLQPE8_Dlm1SXdQGKprmqS2G5oIETGl");
    expect(midnight?.category).toBe("3D");
    expect(midnight?.title).not.toMatch(/\bAI\b/i);

    const afterhours = PROJECTS.find((p) => p.videoId === "1mILDFDWrzQKWi_mLFQItUHfPlIbEDDqz");
    expect(afterhours?.category).toBe("3D");
    expect(afterhours?.title).not.toMatch(/\bAI\b/i);
  });
});

describe("portfolio", () => {
  it("includes the other 4 selected videos natively", () => {
    const ids = PROJECTS.map((p) => p.videoId);
    for (const id of [
      "15u5laDcjF0eI2hSVm5ObTWWWlOqQlaO6",
      "1XZ4WEEweSdHHcuwwGo28S2mG8cuyQP6b",
      "1zSE2mJIyQbAcVI3qp7sKNwFuVO6aksu6",
      "1pktvyad0aWlyvGX220l8rSdmWloX6mtT",
    ]) {
      expect(ids).toContain(id);
    }
  });

  it("serves zero Google Drive embeds or Drive thumbnail links", () => {
    for (const p of PROJECTS) {
      expect(p.source).not.toBe("drive");
      expect(embedUrl(p)).not.toContain("drive.google.com");
      expect(thumbUrl(p)).not.toContain("drive.google.com");
    }
  });

  it("includes complete editing metadata for core video-editing projects", () => {
    const editing = byCategory("Editing");
    for (const title of [
      "Memories Together",
      "Confetti",
      "Chevy Song",
      "30 Seconds Demo",
      "Music Video Edit",
    ]) {
      const project = editing.find((p) => p.title === title);
      expect(project).toBeDefined();
      expect(project?.editType).toBeTruthy();
      expect(project?.blurb).toBeTruthy();
      expect(project?.techniques).toBeTruthy();
      expect(project?.format).toBeTruthy();
    }
  });

  it("populates every video-editing niche filter and verifies all local MP4 + thumbnail assets exist on disk", () => {
    const editing = byCategory("Editing");
    for (const niche of EDITING_NICHES) {
      if (niche === "All") continue;
      const matches = editing.filter((p) => p.editType === niche);
      expect(matches.length).toBeGreaterThanOrEqual(2);
    }

    const conceptEditing = editing.filter((p) => p.source === "local" && p.concept === true);
    expect(conceptEditing).toHaveLength(29);
    expect(new Set(conceptEditing.map((p) => p.videoId)).size).toBe(29);

    const allLocal = PROJECTS.filter((p) => p.source === "local");
    expect(allLocal).toHaveLength(57);
    for (const p of allLocal) {
      const videoRel = embedUrl(p).replace(/^\//, "");
      const thumbRel = thumbUrl(p);
      expect(fs.existsSync(path.resolve("public", videoRel))).toBe(true);
      if (thumbRel.startsWith("/src/")) {
        expect(fs.existsSync(path.resolve(thumbRel.replace(/^\//, "")))).toBe(true);
      } else if (thumbRel.startsWith("/")) {
        expect(fs.existsSync(path.resolve("public", thumbRel.replace(/^\//, "")))).toBe(true);
      } else {
        expect(thumbRel).toBeTruthy();
      }
    }
  });
});
