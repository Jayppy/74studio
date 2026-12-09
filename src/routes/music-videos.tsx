import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectGrid, VideoFacade } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { PROJECTS, type Category } from "@/lib/portfolio";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { pageHead, SITE_URL } from "@/lib/site";
import nothingLastForeverThumb from "@/assets/nothing-last-forever-thumb.jpg";

export const Route = createFileRoute("/music-videos")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "3D, 2D & Music Video Production | 74 Studio",
      "3D music videos ($350/min), 2D animation ($250/min), AI music videos ($80/min), visualizers ($120), and lyric videos crafted for artists.",
      "/music-videos",
      "website",
      {
        image: nothingLastForeverThumb,
        imageAlt: "74 Studio — 3D, 2D & Music Video Production",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Music Video Production",
          serviceType: "3D, 2D & Animated Music Video Production",
          url: `${SITE_URL}/music-videos`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Full-service music video production including 3D environments, custom 2D animation, lyric videos, visualizers and AI-assisted conceptual visuals.",
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Music Video Formats",
            itemListElement: [
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "3D Music Videos" } },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "2D Animation" } },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "Lyric Videos" } },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI Music Videos" } },
            ],
          },
        },
      },
    ),
  component: MusicVideos,
});

const sections: {
  t: string;
  key?: string;
  inquiryService: string;
  d: string;
  who: string;
  del: string[];
  cat: Category;
}[] = [
  {
    t: "3D Music Videos",
    key: "3d_music_video",
    inquiryService: "3D Music Video",
    d: "A bespoke 3D music video asset built to immerse listeners inside the atmosphere, world-building, and visual identity of your release.",
    who: "For artists who want a full visual world around a single, an album rollout, or an official visualizer.",
    del: [
      "Custom 3D visual environments",
      "Camera choreography & direction",
      "Character & atmospheric motion",
      "Music visualizers & streaming loops",
      "4K master delivery",
    ],
    cat: "3D",
  },
  {
    t: "2D Animation",
    key: "2d_music_video",
    inquiryService: "2D Animation",
    d: "An original, hand-crafted 2D animated visual world designed around your track's narrative and unmistakable artistic identity.",
    who: "For musicians and producers who want an illustrated storytelling asset that belongs uniquely to their music.",
    del: [
      "Original character & world identity",
      "Illustrated motion storytelling",
      "Animated cover art & loops",
      "Social release cut-downs",
    ],
    cat: "2D",
  },
  {
    t: "AI Music Videos",
    key: "ai_music_video",
    inquiryService: "AI Music Video",
    d: "A cohesive, story-led visual asset translating your song's mood, lyrics, and sonic direction into bold conceptual storytelling.",
    who: "For independent artists seeking expressive, atmospheric visuals shaped through studio direction.",
    del: [
      "Full-length music video master",
      "Release teaser cut-downs",
      "Vertical social versions",
      "Cover motion loop option",
    ],
    cat: "AI",
  },
  {
    t: "Lyric Videos",
    inquiryService: "Lyric Video",
    d: "A communicative visual asset pairing kinetic typography with your artwork's visual tone so audiences connect directly with every line.",
    who: "For releases that need an engaging lyric presentation ready for YouTube and release campaigns.",
    del: [
      "Kinetic typography direction",
      "Beat-synced lyric timing",
      "Branded artwork styling",
      "Horizontal & vertical formats",
    ],
    cat: "Lyric",
  },
];

function MusicVideos() {
  const { data } = useSuspenseQuery(pricingQuery);
  const byKey = new Map(data.catalog.map((s) => [s.key, s]));

  return (
    <>
      <PageHero
        eyebrow="Music video production"
        title={
          <>
            Your sound.
            <br />
            Your world.
          </>
        }
      >
        From cinematic 3D worlds and custom 2D animation to AI-directed visuals and lyric videos, we
        build promotional visual assets that express your musical identity. Simple
        per-finished-minute pricing means your investment reflects the finished piece your audience
        experiences.
      </PageHero>
      {sections.map((s, i) => {
        const sample = PROJECTS.find((p) => p.category === s.cat);
        const liveService = s.key ? byKey.get(s.key) : undefined;
        const showPrice = liveService && liveService.active && liveService.price != null;
        const formatted = showPrice
          ? formatServiceRate(liveService, (usd) => formatMoney(usd, "USD"))
          : null;

        return (
          <section key={s.t} className="border-t border-border">
            <div
              className={`mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}
            >
              <div className="aspect-video overflow-hidden rounded-sm bg-muted">
                {sample ? (
                  <VideoFacade project={sample} label={`${s.t} sample: ${sample.title}`} />
                ) : (
                  <div className="flex h-full items-center justify-center eyebrow">
                    Samples coming soon
                  </div>
                )}
              </div>
              <div>
                <p className="eyebrow">0{i + 1}</p>
                <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">{s.t}</h2>
                {formatted && (
                  <p className="mt-3 font-display text-2xl font-bold tabular-nums text-steel">
                    {formatted.amount}{" "}
                    <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                      {formatted.unitLabel}
                    </span>
                  </p>
                )}
                <p className="mt-4 text-lg text-muted-foreground">{s.d}</p>
                <p className="mt-3 text-muted-foreground">{s.who}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {s.del.map((d) => (
                    <li key={d} className="border-b border-border pb-2">
                      — {d}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-4">
                  {liveService?.pricingModel === "per_minute" && showPrice ? (
                    <Link
                      to="/pricing"
                      search={{ service: liveService.key }}
                      hash="duration-calculator"
                      className="btn-line"
                    >
                      Estimate duration
                    </Link>
                  ) : (
                    <Link to="/portfolio" className="btn-line">
                      Explore portfolio
                    </Link>
                  )}
                  <Link
                    to="/contact"
                    search={{ service: liveService?.inquiry_service ?? s.inquiryService }}
                    className="btn-chrome"
                  >
                    {liveService?.ctaLabel ?? "Start a project"}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })}
      <section className="mx-auto max-w-7xl border-t border-border px-5 py-24">
        <h2 className="mb-12 text-4xl font-bold uppercase md:text-5xl">Selected music videos</h2>
        <ProjectGrid
          projects={PROJECTS.filter((p) => ["3D", "2D", "AI", "Lyric"].includes(p.category)).slice(
            0,
            6,
          )}
        />
      </section>
      <ClosingCta title="Have a concept in mind?" cta="Request a music video" />
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <p className="eyebrow">Your next release</p>
          <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">Beyond the music video.</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Pair your video with human-designed, non-AI cover artwork, or bring Cover Artwork, Music
            Video, and Short Promo Visualizer together in a complete single-release package.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/album-cover-artwork" className="btn-line">
              Album Cover Artwork
            </Link>
            <Link to="/single-release-promo" className="btn-line">
              Explore the release package
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
