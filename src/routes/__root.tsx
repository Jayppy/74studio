import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { FloatingDiscord } from "@/components/DiscordButton";
import { FestiveGarland } from "@/components/Festive";
import { ProjectPopup } from "@/components/ProjectPopup";
import { Toaster } from "@/components/ui/sonner";
import { installStudioAudioListeners } from "@/lib/studio-audio";
import logo from "@/assets/74-studio-logo.webp";
import {
  absoluteAssetUrl,
  DEFAULT_SOCIAL_IMAGE,
  SITE_NAME,
  SITE_URL,
  SOCIALS,
  STUDIO_EMAIL,
} from "@/lib/site";

// Sitewide structured data: verified studio facts for search engines and AI systems (SEO & GEO).
const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "74 STUDIO",
      url: `${SITE_URL}/`,
      logo: absoluteAssetUrl(logo),
      image: absoluteAssetUrl(DEFAULT_SOCIAL_IMAGE),
      email: STUDIO_EMAIL,
      description:
        "Specialist music-visual production studio serving independent artists, record labels, artist managers and music agencies with music video filming, creative direction, post-production, 2D and 3D animation, visualizers and release artwork.",
      founder: { "@type": "Person", name: "John Peter" },
      areaServed: { "@type": "Place", name: "Worldwide" },
      availableLanguage: ["English"],
      knowsAbout: [
        "Music Video Production",
        "On-Location Music Video Filming",
        "Creative Direction & Pre-Production",
        "Music Video Editing & Post-Production",
        "3D & 2D Animated Music Videos",
        "Music Visualizers & Lyric Videos",
        "Human-Designed Album Cover Artwork",
        "Release Promotional Content",
        "Supplied-Footage Video Editing",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: STUDIO_EMAIL,
        url: `${SITE_URL}/contact`,
        areaServed: "Worldwide",
        availableLanguage: ["English"],
      },
      sameAs: SOCIALS.map((s) => s.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

function NotFoundComponent() {
  return (
    <div className="studio-frame flex min-h-[70vh] items-center justify-center bg-background py-20">
      <div className="max-w-lg text-center">
        <p className="eyebrow">404 · Not found</p>
        <h1 className="mt-3 text-6xl font-bold text-foreground md:text-7xl">404</h1>
        <h2 className="mt-4 text-xl font-semibold uppercase text-foreground">Page not found</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you're looking for doesn't exist or has been moved. Explore our core studio pages
          below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-chrome">
            Go home
          </Link>
          <Link to="/video-editing" className="btn-line">
            Video Editing
          </Link>
          <Link to="/portfolio" className="btn-line">
            Portfolio
          </Link>
          <Link to="/pricing" className="btn-line">
            Pricing
          </Link>
          <Link to="/contact" className="btn-line">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "74 Studio | Music Video Production & Visual Studio" },
      {
        name: "description",
        content:
          "Music video production, filming, editing, visualizers and release content for independent artists, record labels and creative teams worldwide.",
      },
      { name: "author", content: "74 STUDIO" },
      { name: "theme-color", content: "#09090b" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@prodby74" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Manrope:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap",
      },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(ORG_JSON_LD) }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    return installStudioAudioListeners();
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void import("@/integrations/supabase/client")
      .then(({ supabase }) => {
        if (!active) return;
        const { data } = supabase.auth.onAuthStateChange((event) => {
          if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
          router.invalidate();
          if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        /* Supabase client optional on public routes when unconfigured. */
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteHeader />
      <FestiveGarland />
      <main className="w-full overflow-x-clip">
        <Outlet />
      </main>
      <SiteFooter />
      <FloatingDiscord />
      <ProjectPopup />
      <Toaster />
    </QueryClientProvider>
  );
}
