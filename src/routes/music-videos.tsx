import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Camera, Clapperboard, Compass, Film, Sparkles } from "lucide-react";
import { ProjectGrid, VideoFacade } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { RemoteFilmingAssuranceSection } from "@/components/LabelAssuranceBand";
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
      "Music Video Production, Filming & Animation | 74 Studio",
      "End-to-end music video shoots, creative direction, 3D & 2D animation, and cinematic post-production for artists, labels and teams.",
      "/music-videos",
      "website",
      {
        image: nothingLastForeverThumb,
        imageAlt: "74 Studio — Music Video Production, Filming & Animation",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Music Video Production & Filming",
          serviceType: "Music Video Filming, Creative Direction, Animation & Post-Production",
          url: `${SITE_URL}/music-videos`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Complete music video production spanning concept development, creative direction, on-location filming with remote partner crews, 2D and 3D animation, post-production, and promotional cut-downs.",
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Music Video Production Disciplines",
            itemListElement: [
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "Music Video Shoots" } },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Creative Direction & Pre-Production" },
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Music Video Post-Production" },
              },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "3D Music Videos" } },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "2D Animation" } },
              { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI Music Videos" } },
            ],
          },
        },
      },
    ),
  component: MusicVideos,
});

const PRODUCTION_PILLARS = [
  {
    code: "A",
    eyebrow: "Music Video Shoots · Request a Quote",
    title: "Music video shoots & filming",
    badge: "Project-Based Quotation",
    icon: Camera,
    summary:
      "We coordinate on-location shoots through trusted production professionals collaborating with 74 STUDIO remotely across locations—so you can film performance or narrative scenes where your project needs to live.",
    bullets: [
      "On-location music video filming coordinated to your chosen location",
      "Artist performance shoots & expressive multi-setup framing",
      "Cinematic music video production guided by director oversight",
      "Visual storytelling and scene planning aligned to track energy",
      "Camera and production coordination through vetted local crew partners",
      "Filming executed directly from an agreed creative direction",
    ],
    ctaLabel: "Request a shoot quote",
    to: "/contact" as const,
    search: { mode: "filming" as const, service: "Music Video Shoot (On-Location Filming)" },
  },
  {
    code: "B",
    eyebrow: "Creative Direction & Pre-Production · Request a Quote",
    title: "Creative direction & planning",
    badge: "Project-Based Quotation",
    icon: Compass,
    summary:
      "Start with a finished mix, demo, or rough idea. We shape the creative vision before cameras roll or frames are rendered so every scene serves the track.",
    bullets: [
      "Music video concept development tailored to artist identity",
      "Written visual treatments for artists, labels & teams",
      "Moodboards and curated visual reference development",
      "Storyboards and scene-by-scene shot planning",
      "Production planning aligned with release schedules",
    ],
    ctaLabel: "Discuss creative direction",
    to: "/contact" as const,
    search: { mode: "filming" as const, service: "Creative Direction & Production Planning" },
  },
  {
    code: "C",
    eyebrow: "Music Video Post-Production · From $50 / min (Editing)",
    title: "Post-production & finishing",
    badge: "Editing Rates or Combined Quote",
    icon: Film,
    summary:
      "Already filmed your footage—or pairing a 74 STUDIO shoot with full finishing? Our post-production bench shapes pacing, colour, effects, and delivery masters.",
    bullets: [
      "Professional narrative & performance music video editing",
      "Cinema colour correction and creative look grading",
      "Custom motion graphics and title treatments",
      "Visual effects, composites & tactile enhancements",
      "Beat-synced transitions and rhythmic pacing cuts",
      "Clean widescreen and streaming master delivery",
    ],
    ctaLabel: "Request a post quote",
    to: "/contact" as const,
    search: { mode: "editing" as const, service: "Short-Form/Long-Form Editing" },
  },
  {
    code: "D",
    eyebrow: "Additional Promotional Content · Release Rollout",
    title: "Promo cuts, teasers & BTS",
    badge: "Add-On or Release Pack",
    icon: Sparkles,
    summary:
      "Extend your flagship shoot or video asset into campaign-ready edits so your release connects across YouTube, TikTok, Reels, and streaming announcements.",
    bullets: [
      "Short-form promotional edits cut for hook velocity",
      "Vertical 9:16 video versions tailored for mobile feeds",
      "Pre-save release teasers and cinematic trailers",
      "Behind-the-scenes edits when shoot footage is available",
    ],
    ctaLabel: "Include promo deliverables",
    to: "/contact" as const,
    search: { mode: "filming" as const, service: "Music Video Production + Promotional Content" },
  },
] as const;

const ANIMATED_FORMATS: {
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
    d: "A cohesive, story-led AI-assisted visual asset translating your song's mood, lyrics, and sonic direction into bold conceptual storytelling.",
    who: "For independent artists seeking expressive, surreal visuals shaped through human creative direction and editorial pacing.",
    del: [
      "Full-length music video master",
      "Release teaser cut-downs",
      "Vertical social versions",
      "Clear AI-assisted format labeling",
    ],
    cat: "AI",
  },
];

const WORKFLOW_5_STAGES = [
  [
    "01 Discovery",
    "Share your song, preferred shoot or visual approach, location preference if filming, references, and target drop date.",
  ],
  [
    "02 Direction",
    "We align on treatment, moodboard, shot list, or visual scope—plus clear filming vs. post-production pricing before starting.",
  ],
  [
    "03 Production",
    "On-location filming via our coordinated remote shoot professionals, 2D/3D/AI visual build, or supplied-footage post-production.",
  ],
  [
    "04 Refinement",
    "Review edits and visual passes with focused notes and minor adjustments handled inside the agreed creative scope.",
  ],
  [
    "05 Delivery",
    "Receive final graded masters, alternate vertical ratios, teasers, and clean files ready for every music platform.",
  ],
] as const;

function MusicVideos() {
  const { data } = useSuspenseQuery(pricingQuery);
  const byKey = new Map(data.catalog.map((s) => [s.key, s]));

  return (
    <>
      <PageHero
        eyebrow="Music Video Production & Filming"
        title={
          <>
            Creative direction.
            <br />
            Filming to final cut.
          </>
        }
      >
        We don’t just edit music videos—we help bring them to life. From concept treatments and
        on-location filming coordinated remotely with production professionals in your preferred
        location to 2D/3D animation, colour grading, and release cut-downs, 74 STUDIO builds
        complete visuals shaped around your music.
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/contact"
            search={{
              mode: "filming",
              service: "Full Music Video Production (Direction + Filming + Post)",
            }}
            className="btn-chrome"
          >
            Request a production quote
          </Link>
          <Link to="/music-visuals" className="btn-line">
            Visualizers &amp; lyric videos
          </Link>
          <Link to="/pricing" hash="duration-calculator" className="btn-line">
            Estimate post-production
          </Link>
        </div>
      </PageHero>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Four Clear Disciplines</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                <span className="text-chrome">Filming, direction, post &amp; promo</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Filming and full creative production use project-based quotations tailored to shoot
              requirements—never conflated with supplied-footage editing rates.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {PRODUCTION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.code}
                  className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {pillar.eyebrow}
                    </p>
                    <span className="rounded-sm border border-border bg-card px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {pillar.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {pillar.summary}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2 border-t border-border/80 pt-5 text-sm text-foreground/85">
                    {pillar.bullets.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3 pt-2">
                    <Link to={pillar.to} search={pillar.search} className="btn-chrome">
                      {pillar.ctaLabel}
                    </Link>
                    {pillar.code === "C" && (
                      <Link to="/video-editing" className="btn-line">
                        Supplied-footage editing ($50/min)
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="studio-frame py-20">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="eyebrow">Who it’s for</p>
            <h3 className="mt-3 font-display text-xl font-bold uppercase">
              Artists, labels &amp; agencies
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Built for independent recording artists preparing flagship releases, managers
              coordinating shoots across artist schedules, and agencies needing full visual
              execution without fragmenting vendors.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="eyebrow">What you supply</p>
            <h3 className="mt-3 font-display text-xl font-bold uppercase">
              Track, direction &amp; schedule
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Send your audio file or private streaming link, any lyrics or mood references,
              preferred filming city/region if shooting live, and target release dates. Partial
              ideas are welcome.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="eyebrow">What’s included</p>
            <h3 className="mt-3 font-display text-xl font-bold uppercase">
              Transparent quoted scope
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Every project quotation defines whether creative direction, on-location shoot
              coordination, animation, post-production, and social cut-downs are included—with zero
              hidden surprises.
            </p>
          </div>
        </div>
      </section>

      <RemoteFilmingAssuranceSection />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">3D, 2D &amp; AI-Assisted Worlds</p>
              <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
                <span className="text-chrome">Animated &amp; conceptual production</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Prefer a bespoke visual universe—or combining live performance filming with animation?
              Explore our per-finished-minute studio visual formats below.
            </p>
          </div>
        </div>
      </section>

      {ANIMATED_FORMATS.map((s, i) => {
        const sample = PROJECTS.find((p) => p.category === s.cat);
        const liveService = s.key ? byKey.get(s.key) : undefined;
        const showPrice = liveService && liveService.active && liveService.price != null;
        const formatted = showPrice
          ? formatServiceRate(liveService, (usd) => formatMoney(usd, "USD"))
          : null;

        return (
          <section key={s.t} className="w-full border-t border-border">
            <div
              className={`studio-frame grid items-center gap-12 py-20 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}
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

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="eyebrow">5-Stage Workflow</p>
              <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
                How production moves forward
              </h2>
            </div>
            <Link to="/music-visuals" className="link-steel inline-flex items-center gap-2">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
              Looking for visualizers or lyric videos? →
            </Link>
          </div>
          <ol className="mt-10 grid divide-y divide-border rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {WORKFLOW_5_STAGES.map(([title, detail]) => (
              <li key={title} className="p-5">
                <h3 className="font-display text-base font-bold uppercase text-steel">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="studio-frame border-t border-border py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Showcase</p>
            <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">Selected music videos</h2>
          </div>
          <Link to="/portfolio" className="btn-line">
            View full portfolio
          </Link>
        </div>
        <ProjectGrid
          projects={PROJECTS.filter((p) =>
            ["LiveAction", "3D", "2D", "AI", "Lyric"].includes(p.category),
          ).slice(0, 6)}
        />
      </section>

      <ClosingCta
        title="Ready to bring your music video to life?"
        cta="Request a production quote"
      />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Complete your release</p>
          <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">Beyond the music video.</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Pair your video with streaming visualizers, kinetic lyric direction, and human-designed
            release artwork built under the same creative roof.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/music-visuals" className="btn-line">
              Visualizers &amp; Lyric Videos
            </Link>
            <Link to="/release-artwork" className="btn-line">
              Release Artwork
            </Link>
            <Link to="/single-release-promo" className="btn-line">
              Complete Single Release Suite
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
