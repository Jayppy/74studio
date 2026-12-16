import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Disc3, Sparkles, Type } from "lucide-react";
import { ProjectGrid, VideoFacade } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { PROJECTS } from "@/lib/portfolio";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { pageHead, SITE_URL } from "@/lib/site";
import mixtrapThumb from "@/assets/mixtrap-thumb.jpg";

export const Route = createFileRoute("/music-visuals")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "Music Visualizers, Canvas & Lyric Videos | 74 Studio",
      "Custom music visualizers ($120), Spotify Canvas loops, and beat-synced kinetic lyric videos crafted around your release sound and artwork.",
      "/music-visuals",
      "website",
      {
        image: mixtrapThumb,
        imageAlt: "74 Studio — Music Visualizers, Canvas & Lyric Videos",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Music Visualizers & Lyric Videos",
          serviceType: "Music Visualizers, Spotify Canvas Loops & Kinetic Lyric Videos",
          url: `${SITE_URL}/music-visuals`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Custom audio visualizers, Spotify Canvas looping motion art, and kinetic lyric videos tailored to independent artists, labels, and music campaigns.",
        },
      },
    ),
  component: MusicVisuals,
});

const WORKFLOW_STEPS = [
  ["01 Track & Art", "Share your audio master, cover art files, lyrics, and timing notes."],
  ["02 Motion Concept", "Lock visual tempo, typography tone, and colour direction before build."],
  ["03 Visual Build", "Animate artwork layers, reactive motion elements, and lyric cadence."],
  [
    "04 Cut Refinement",
    "Refine lyric legibility, timing accents, and pacing across two consolidated revision rounds within scope.",
  ],
  ["05 Platform Delivery", "Export crisp 16:9 YouTube masters, 9:16 Spotify Canvas, and teasers."],
] as const;

function MusicVisuals() {
  const { data } = useSuspenseQuery(pricingQuery);
  const visualizerService = data.catalog.find((s) => s.key === "visualizer");
  const showVisualizerPrice =
    visualizerService && visualizerService.active && visualizerService.price != null;
  const formattedRate = showVisualizerPrice
    ? formatServiceRate(visualizerService, (usd) => formatMoney(usd, "USD"))
    : { amount: "$120", unitLabel: "per asset" };

  const visualProjects = PROJECTS.filter(
    (p) =>
      p.category === "Lyric" ||
      p.videoId === "2K9uwPJVoPk" ||
      p.videoId === "1v7X-57LmZgb98f_b4lk1PXEpuTK6FRIR" ||
      p.videoId === "WtOfuXSLuOM" ||
      p.videoId === "jfPsQLVv9ts",
  );
  const lyricSample = PROJECTS.find((p) => p.category === "Lyric");
  const visualizerSample =
    PROJECTS.find((p) => p.videoId === "2K9uwPJVoPk") ??
    PROJECTS.find((p) => p.videoId === "1v7X-57LmZgb98f_b4lk1PXEpuTK6FRIR");

  return (
    <>
      <PageHero
        eyebrow="Music Visuals · Visualizers, Canvas & Lyrics"
        title={
          <>
            Motion built for
            <br />
            every release touchpoint.
          </>
        }
      >
        Keep listeners immersed wherever your track plays—from official YouTube visualizers and
        beat-synced kinetic lyric videos to seamless vertical Spotify Canvas loops shaped directly
        from your release artwork.
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/contact"
            search={{
              service: visualizerService?.inquiry_service ?? "Music Visualizer",
              service_key: "visualizer",
              ...(showVisualizerPrice && visualizerService?.price != null
                ? { estimate: visualizerService.price, display: formattedRate.amount }
                : {}),
            }}
            className="btn-chrome"
          >
            Commission a music visual
          </Link>
          <Link to="/music-videos" className="btn-line">
            Full music video production
          </Link>
        </div>
      </PageHero>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid items-center gap-12 py-20 md:grid-cols-2">
          <div className="aspect-video overflow-hidden rounded-sm bg-muted">
            {visualizerSample ? (
              <VideoFacade
                project={visualizerSample}
                label={`Visualizer sample: ${visualizerSample.title}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center eyebrow">
                Samples coming soon
              </div>
            )}
          </div>
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Disc3 className="h-4 w-4" aria-hidden="true" />
              01 · Audio Visualizers &amp; Spotify Canvas
            </p>
            <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">
              Music visualizers &amp; loops
            </h2>
            {showVisualizerPrice && (
              <p className="mt-3 font-display text-2xl font-bold tabular-nums text-steel">
                {formattedRate.amount}{" "}
                <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  {formattedRate.unitLabel}
                </span>
              </p>
            )}
            <p className="mt-4 text-lg text-muted-foreground">
              Give YouTube audio uploads, singles, and EP drops an unmistakable motion signature
              that stays consistent across full track playbacks and 8-second Spotify Canvas loops.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="border-b border-border pb-2">
                — Artwork-driven motion animation &amp; atmospheric depth
              </li>
              <li className="border-b border-border pb-2">
                — 16:9 YouTube official audio visual master
              </li>
              <li className="border-b border-border pb-2">
                — Seamless 9:16 vertical Spotify Canvas &amp; story loop options
              </li>
              <li className="border-b border-border pb-2">
                — Clean colour balance aligned with single &amp; album branding
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/contact"
                search={{
                  service: visualizerService?.inquiry_service ?? "Music Visualizer",
                  service_key: "visualizer",
                  ...(showVisualizerPrice && visualizerService?.price != null
                    ? { estimate: visualizerService.price, display: formattedRate.amount }
                    : {}),
                }}
                className="btn-chrome"
              >
                Order a visualizer
              </Link>
              <Link to="/pricing" className="btn-line">
                Compare release pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full border-t border-border">
        <div className="studio-frame grid items-center gap-12 py-20 md:grid-cols-2">
          <div className="aspect-video overflow-hidden rounded-sm bg-muted md:order-2">
            {lyricSample ? (
              <VideoFacade
                project={lyricSample}
                label={`Lyric video sample: ${lyricSample.title}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center eyebrow">
                Samples coming soon
              </div>
            )}
          </div>
          <div className="md:order-1">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Type className="h-4 w-4" aria-hidden="true" />
              02 · Beat-Synced Typography
            </p>
            <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">Lyric videos</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Put every bar and chorus front-and-center with kinetic typography, layered artwork
              textures, and pacing locked accurately to vocal cadence—built for YouTube and release
              campaigns.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="border-b border-border pb-2">
                — Expressive kinetic typography &amp; release typeface direction
              </li>
              <li className="border-b border-border pb-2">
                — Frame-accurate vocal &amp; beat lyric timing
              </li>
              <li className="border-b border-border pb-2">
                — Branded motion backgrounds derived from your release art
              </li>
              <li className="border-b border-border pb-2">
                — Optional vertical lyric teaser cut-downs for social hooks
              </li>
            </ul>
            <Link to="/contact" search={{ service: "Lyric Video" }} className="btn-chrome mt-8">
              Request a lyric video
            </Link>
          </div>
        </div>
      </section>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="rounded-lg border border-border bg-background p-6">
              <p className="eyebrow">Who it’s for</p>
              <h3 className="mt-3 font-display text-xl font-bold uppercase">Every release tier</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Essential for singles, album tracklists needing YouTube audio visuals, B-sides, and
                promotional follow-ups that keep release momentum alive alongside flagship music
                videos.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-6">
              <p className="eyebrow">What you supply</p>
              <h3 className="mt-3 font-display text-xl font-bold uppercase">
                Audio, lyrics &amp; artwork
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Provide your WAV/MP3 audio track, confirmed lyric sheet (if requesting lyric
                motion), and existing cover artwork or visual mood references. Need custom art too?
                We design covers in-house.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-6">
              <p className="eyebrow">Release synergy</p>
              <h3 className="mt-3 font-display text-xl font-bold uppercase">
                Built as one visual system
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Pair your visualizer with{" "}
                <Link to="/release-artwork" className="text-steel underline underline-offset-4">
                  $80 human-designed cover artwork
                </Link>{" "}
                or bundle Cover Art, Artwork-Driven Visualizer, Vertical Loop, and 4 Promo Cutdowns
                inside our $450 Complete Single Release Suite (non-filming scope).
              </p>
            </div>
          </div>

          <div className="mt-14 border-t border-border pt-12">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              5-Stage Visual Workflow
            </p>
            <ol className="mt-6 grid divide-y divide-border rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
              {WORKFLOW_STEPS.map(([title, detail]) => (
                <li key={title} className="p-5">
                  <h3 className="font-display text-base font-bold uppercase text-steel">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="studio-frame py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Featured visualizers &amp; lyrics</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">Selected motion work</h2>
          </div>
          <Link to="/portfolio" className="btn-line">
            View full portfolio
          </Link>
        </div>
        <ProjectGrid projects={visualProjects} />
      </section>

      <ClosingCta title="Ready to animate your next release?" cta="Start a visualizer brief" />
    </>
  );
}
