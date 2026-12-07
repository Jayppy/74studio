export type NitroBuildTarget = "cloudflare-module" | "node-server";

export interface NitroTargetConfig {
  preset: NitroBuildTarget;
  compatibilityDate?: string;
  cloudflare?: {
    nodeCompat: boolean;
    deployConfig: boolean;
  };
}

export function isCloudflareBuildEnv(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const explicitPreset = env["NITRO_PRESET"]?.trim().toLowerCase();
  if (explicitPreset === "cloudflare-module" || explicitPreset === "cloudflare_module") {
    return true;
  }
  if (explicitPreset === "node-server" || explicitPreset === "node_server") {
    return false;
  }

  return (
    env["WORKERS_CI"] === "1" ||
    env["WORKERS_CI"] === "true" ||
    env["CF_PAGES"] === "1" ||
    env["CLOUDFLARE"] === "1" ||
    env["CLOUDFLARE"] === "true"
  );
}

export function resolveNitroTargetConfig(
  env: Record<string, string | undefined> = process.env,
): NitroTargetConfig {
  if (isCloudflareBuildEnv(env)) {
    return {
      preset: "cloudflare-module",
      compatibilityDate: "2025-07-13",
      cloudflare: {
        nodeCompat: true,
        deployConfig: true,
      },
    };
  }

  return {
    preset: "node-server",
  };
}
