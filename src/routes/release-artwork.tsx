import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Layers, Palette, Sparkles } from "lucide-react";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { coverArtToProject } from "@/lib/cover-art";
import { coverArtQuery } from "@/lib/cover-art-query";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/release-artwork")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(pricingQuery),
      context.queryClient.ensureQueryData(coverArtQuery),
    ]);
  },
  head: () =>
    pageHead(
      "Release Artwork & Single Visual Identity | 74 Studio",
      "100% human-designed single and album cover artwork paired with cohesive release promo visuals for artists, labels and release rollouts.",
      "/release-artwork",
      "website",
      {
        image: "/portfolio-cover-art/strange-5s-top-villain.jpg",
        imageAlt: "74 Studio — Human-Designed Release Cover Artwork",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Release Artwork & Visual Identity",
          serviceType: "Human-Designed Album & Single Cover Artwork and Release Suites",
          url: `${SITE_URL}/release-artwork`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Original, non-AI cover artwork and unified single-release visual identity systems crafted by human illustrators and designers for independent musicians and record labels.",
        },
      },
    ),
  component: ReleaseArtwork,
});

const ARTWORK_WORKFLOW = [
  ["01 Sonic Brief", "Listen to your track, unpack mood references, titles & credits."],
  ["02 Concept Direction", "Sketch visual direction, composition & typography approach."],
  [
    "03 Hand-Crafted Design",
    "Original illustration, photography compositing & print-grade finish.",
  ],
  [
    "04 Refinement",
    "Polish colour tones, track title lockup & hierarchy across two consolidated revision rounds.",
  ],
  ["05 Streaming Delivery", "High-res square masters ready for DSPs, press kits & promo loops."],
] as const;

function ReleaseArtwork() {
  const { data: pricingData } = useSuspenseQuery(pricingQuery);
  const { data: coverArtData } = useSuspenseQuery(coverArtQuery);

  const artworkService = pricingData.catalog.find((s) => s.key === "album_cover");
  const singleSuiteService = pricingData.catalog.find((s) => s.key === "single_release");

  const showArtPrice = artworkService && artworkService.active && artworkService.price != null;
  const artRate = showArtPrice
    ? formatServiceRate(artworkService, (usd) => formatMoney(usd, "USD"))
    : { amount: "$80", unitLabel: "per cover" };

  const showSuitePrice =
    singleSuiteService && singleSuiteService.active && singleSuiteService.price != null;
  const suiteRate = showSuitePrice
    ? formatServiceRate(singleSuiteService, (usd) => formatMoney(usd, "USD"))
    : { amount: "$450", unitLabel: "complete release suite" };

  const coverProjects = coverArtData.items.filter((item) => item.visible).map(coverArtToProject);

  return (
    <>
      <PageHero
        eyebrow="Release Artwork · 100% Human-Designed"
        title={
          <>
            Your sound.
            <br />
            Visual identity first.
          </>
        }
      >
        Original cover artwork crafted by human designers and illustrators—never AI-generated—plus
        cohesive release suites pairing cover design, music video production, and promo visuals
        under one unified visual world.
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/contact"
            search={{
              service:
                artworkService?.inquiry_service ?? "Album Cover Artwork (Non-AI / Human-Designed)",
              service_key: "album_cover",
              ...(showArtPrice && artworkService?.price != null
                ? { estimate: artworkService.price, display: artRate.amount }
                : {}),
            }}
            className="btn-chrome"
          >
            Commission cover artwork
          </Link>
          <Link to="/single-release-promo" className="btn-line">
            Explore single release suite
          </Link>
        </div>
      </PageHero>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid gap-8 py-20 lg:grid-cols-2">
          <article className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card sm:p-8">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Palette className="h-4 w-4" aria-hidden="true" />
              01 · Single &amp; Album Cover Artwork (Non-AI)
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase">
              Original release covers
            </h2>
            {showArtPrice && (
              <p className="mt-3 font-display text-3xl font-bold tabular-nums text-steel">
                {artRate.amount}{" "}
                <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  {artRate.unitLabel}
                </span>
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Every single, EP, and album cover is built from scratch by real illustrators and
              designers around your music—zero AI imagery, clean streaming legibility at thumbnail
              scale, and press-ready resolution.
            </p>
            <ul className="mt-6 flex-1 space-y-2 border-t border-border/80 pt-5 text-sm text-foreground/85">
              <li>— 100% human-designed artwork (no AI cover generation)</li>
              <li>— Custom typography &amp; release title lockup</li>
              <li>— High-resolution masters sized for Spotify, Apple Music &amp; press kits</li>
              <li>— Compatible with motion visualizers &amp; video openers</li>
              <li>— Two consolidated revision rounds included within scope</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/contact"
                search={{
                  service:
                    artworkService?.inquiry_service ??
                    "Album Cover Artwork (Non-AI / Human-Designed)",
                  service_key: "album_cover",
                  ...(showArtPrice && artworkService?.price != null
                    ? { estimate: artworkService.price, display: artRate.amount }
                    : {}),
                }}
                className="btn-chrome"
              >
                Order cover artwork
              </Link>
              <Link to="/album-cover-artwork" className="btn-line">
                Dedicated cover art page
              </Link>
            </div>
          </article>

          <article className="flex flex-col rounded-lg border border-steel/45 bg-background p-7 shadow-card sm:p-8">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Layers className="h-4 w-4" aria-hidden="true" />
              02 · Unified Drop Package
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase">
              Complete single release suite
            </h2>
            {showSuitePrice && (
              <p className="mt-3 font-display text-3xl font-bold tabular-nums text-steel">
                {suiteRate.amount}{" "}
                <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  {suiteRate.unitLabel}
                </span>
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Bring human-designed single cover artwork ($80 standalone value), a full-track
              artwork-driven visualizer, a vertical release loop, and four promo cutdowns together
              under one creative direction.
            </p>
            <ul className="mt-6 flex-1 space-y-2 border-t border-border/80 pt-5 text-sm text-foreground/85">
              <li>— Creative direction &amp; 100% human-designed single cover artwork</li>
              <li>— 1 artwork-driven full-track music visualizer + 1 vertical release loop</li>
              <li>— 4 short-form promo cutdowns for TikTok, Reels &amp; Shorts</li>
              <li>— Includes two consolidated revision rounds within scope</li>
              <li>— Excludes on-location filming shoots &amp; bespoke 2D/3D animation</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/contact"
                search={{
                  service:
                    singleSuiteService?.inquiry_service ??
                    "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
                  service_key: "single_release",
                  ...(showSuitePrice && singleSuiteService?.price != null
                    ? { estimate: singleSuiteService.price, display: suiteRate.amount }
                    : {}),
                }}
                className="btn-chrome"
              >
                Book release suite
              </Link>
              <Link to="/single-release-promo" className="btn-line">
                Full suite breakdown
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="studio-frame py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Non-AI Artwork Showcase</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              Human-designed cover gallery
            </h2>
          </div>
          <Link to="/portfolio" className="btn-line">
            View all portfolio work
          </Link>
        </div>
        <ProjectGrid projects={coverProjects} />
      </section>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            5-Stage Artwork Process
          </p>
          <ol className="mt-6 grid divide-y divide-border rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {ARTWORK_WORKFLOW.map(([title, detail]) => (
              <li key={title} className="p-5">
                <h3 className="font-display text-base font-bold uppercase text-steel">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ClosingCta
        title="Give your next release its visual signature."
        cta="Order release artwork"
      />
    </>
  );
}
