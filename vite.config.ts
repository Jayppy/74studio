// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { resolveNitroTargetConfig } from "./src/lib/nitro-target";

export default defineConfig({
  nitro: resolveNitroTargetConfig(),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    optimizeDeps: {
      include: [
        "@radix-ui/react-accordion",
        "@radix-ui/react-dialog",
        "@radix-ui/react-popover",
        "@radix-ui/react-slot",
        "@supabase/supabase-js",
        "@tanstack/react-query",
        "class-variance-authority",
        "clsx",
        "cmdk",
        "lucide-react",
        "sonner",
        "tailwind-merge",
        "zod",
      ],
    },
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
      hmr: process.env["LOVABLE_SANDBOX"] === "1" ? { overlay: false } : false,
      watch: {
        ignored: [
          "**/.output/**",
          "**/.tanstack/**",
          "**/.lovable/**",
          "**/dist/**",
          "**/.wrangler/**",
          "**/public/portfolio-videos/**",
          "**/public/portfolio-thumbs/**",
        ],
      },
    },
  },
});
