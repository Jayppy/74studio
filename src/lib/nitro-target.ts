export type NitroBuildTarget = "cloudflare-pages" | "cloudflare-module" | "node-server";

export interface NitroTargetConfig {
  preset: NitroBuildTarget;
  compatibilityDate?: string;
  cloudflare?: {
    nodeCompat: boolean;
    deployConfig: boolean;
  };
}

function cloudflareOptions(preset: "cloudflare-pages" | "cloudflare-module"): NitroTargetConfig {
  return {
    preset,
    compatibilityDate: "2025-07-13",
    cloudflare: {
      nodeCompat: true,
      deployConfig: true,
    },
  };
}

export function resolveNitroBuildTarget(
  env: Record<string, string | undefined> = process.env,
): NitroBuildTarget {
  const explicitPreset = env["NITRO_PRESET"]?.trim().toLowerCase();
  if (explicitPreset === "cloudflare-pages" || explicitPreset === "cloudflare_pages") {
    return "cloudflare-pages";
  }
  if (explicitPreset === "cloudflare-module" || explicitPreset === "cloudflare_module") {
    return "cloudflare-module";
  }
  if (explicitPreset === "node-server" || explicitPreset === "node_server") {
    return "node-server";
  }

  if (env["CF_PAGES"] === "1" || env["CF_PAGES"] === "true") {
    return "cloudflare-pages";
  }

  if (
    env["WORKERS_CI"] === "1" ||
    env["WORKERS_CI"] === "true" ||
    env["CLOUDFLARE"] === "1" ||
    env["CLOUDFLARE"] === "true"
  ) {
    return "cloudflare-module";
  }

  return "node-server";
}

export function isCloudflareBuildEnv(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return resolveNitroBuildTarget(env) !== "node-server";
}

export function resolveNitroTargetConfig(
  env: Record<string, string | undefined> = process.env,
): NitroTargetConfig {
  const target = resolveNitroBuildTarget(env);
  if (target === "node-server") {
    return { preset: "node-server" };
  }
  return cloudflareOptions(target);
}
