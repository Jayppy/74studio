import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  byCategory,
  EDITING_NICHES,
  embedUrl,
  HOME_EDITING_SLUGS,
  homeSelectedWorks,
  PROJECTS,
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
  it("leads with 5 featured video editing projects followed by the 15 chosen Drive videos in order", () => {
    expect(homeSelectedWorks().map((p) => p.videoId)).toEqual([
      ...HOME_EDITING_SLUGS,
      ...FOLDER_ORDER,
    ]);
  });
});

describe("portfolio", () => {
  it("includes the other 4 videos from the Selected works folder", () => {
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

  it("populates every video-editing niche filter and provides valid local MP4 + thumbnail assets", () => {
    const editing = byCategory("Editing");
    for (const niche of EDITING_NICHES) {
      if (niche === "All") continue;
      const matches = editing.filter((p) => p.editType === niche);
      expect(matches.length).toBeGreaterThanOrEqual(2);
    }

    const localProjects = editing.filter((p) => p.source === "local");
    expect(localProjects).toHaveLength(28);
    expect(new Set(localProjects.map((p) => p.videoId)).size).toBe(28);

    for (const p of localProjects) {
      expect(p.concept).toBe(true);
      expect(p.client).toBe("Concept project");
      const videoRel = embedUrl(p).replace(/^\//, "");
      const thumbRel = thumbUrl(p).replace(/^\//, "");
      expect(fs.existsSync(path.resolve("public", videoRel))).toBe(true);
      expect(fs.existsSync(path.resolve("public", thumbRel))).toBe(true);
    }
  });
});
