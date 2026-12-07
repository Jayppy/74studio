import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isCloudflareBuildEnv, resolveNitroTargetConfig } from "@/lib/nitro-target";

const CLOUDFLARE_STATIC_ASSET_MAX_BYTES = 25 * 1024 * 1024;

function walkFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

describe("nitro build target selection", () => {
  it("defaults to node-server for AI Studio and standard Node environments", () => {
    expect(isCloudflareBuildEnv({})).toBe(false);
    expect(resolveNitroTargetConfig({})).toEqual({ preset: "node-server" });
  });

  it("switches to cloudflare-module with deployConfig on Cloudflare Workers Builds", () => {
    expect(isCloudflareBuildEnv({ WORKERS_CI: "1" })).toBe(true);
    expect(resolveNitroTargetConfig({ WORKERS_CI: "1" })).toEqual({
      preset: "cloudflare-module",
      compatibilityDate: "2025-07-13",
      cloudflare: {
        nodeCompat: true,
        deployConfig: true,
      },
    });
  });

  it("supports CF_PAGES, CLOUDFLARE, and explicit NITRO_PRESET overrides", () => {
    expect(resolveNitroTargetConfig({ CF_PAGES: "1" }).preset).toBe("cloudflare-module");
    expect(resolveNitroTargetConfig({ CLOUDFLARE: "1" }).preset).toBe("cloudflare-module");
    expect(resolveNitroTargetConfig({ NITRO_PRESET: "cloudflare-module" }).preset).toBe(
      "cloudflare-module",
    );
    expect(resolveNitroTargetConfig({ WORKERS_CI: "1", NITRO_PRESET: "node-server" })).toEqual({
      preset: "node-server",
    });
  });
});

describe("Cloudflare static asset size compliance", () => {
  it("keeps every public static asset under Cloudflare Workers 25 MiB per-file limit", () => {
    const publicDir = path.resolve("public");
    const files = walkFiles(publicDir);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const size = fs.statSync(file).size;
      expect(size, `${file} exceeds 25 MiB`).toBeLessThan(CLOUDFLARE_STATIC_ASSET_MAX_BYTES);
    }
  });
});
