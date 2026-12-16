import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Camera, Clapperboard, Compass, Film, Globe2, ShieldCheck } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProjectGrid, VideoFacade } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { RemoteFilmingAssuranceSection } from "@/components/LabelAssuranceBand";
import { PROJECTS, type Category } from "@/lib/portfolio";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import {
  LOCATION_PRODUCTION_FAQ,
  PRODUCTION_DELIVERY_CATEGORIES,
  PRODUCTION_NETWORK_STEPS,
} from "@/lib/studio-credibility";
import { pageHead, SITE_URL } from "@/lib/site";
import nothingLastForeverThumb from "@/assets/nothing-last-forever-thumb.jpg";
import remoteProductionNetworkImg from "@/assets/images/remote_production_network_1797444392685.jpg";

export const Route = createFileRoute("/music-videos")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "Music Video Production & Creative Direction | 74 Studio",
      "Music video production, creative direction, post-production, and location-based local crew coordination led by 74 Studio for artists worldwide.",
      "/music-videos",
      "website",
      {
        image: nothingLastForeverThumb,
        imageAlt: "74 Studio — Music Video Production & Creative Direction",
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Music Video Production & Creative Direction",
            serviceType:
              "Creative Development, On-Location Music Video Production, Post-Production & Animation",
            url: `${SITE_URL}/music-videos`,
            provider: { "@id": `${SITE_URL}/#organization` },
            areaServed: { "@type": "Place", name: "Worldwide" },
            description:
              "Music video production spanning creative development, location-based partner shoot coordination, post-production editing, colour grading, motion graphics, VFX, and 2D/3D animation.",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Music Video Production Disciplines",
              itemListElement: [
                {
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: "Creative Development" },
                },
                {
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: "Production & Location-Based Filming",
                  },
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
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: LOCATION_PRODUCTION_FAQ.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          },
        ],
      },
    ),
  component: MusicVideos,
});

const PRODUCTION_SERVICE_AREAS = [
  {
    code: "01",
    eyebrow: "Creative Development · Treatments & Planning",
    title: "Creative Development",
    badge: "Concept & Direction",
    icon: Compass,
    summary:
      "Bring a finished track, rough demo, or initial creative spark. We build a clear visual world before filming starts so every shot serves your music.",
    bullets: [
      "Concept development",
      "Visual treatments",
      "Moodboards and visual references",
      "Storyboarding",
      "Shot planning",
      "Creative direction",
    ],
    ctaLabel: "Discuss creative direction",
    to: "/contact" as const,
    search: { mode: "filming" as const, service: "Creative Direction & Production Planning" },
  },
  {
    code: "02",
    eyebrow: "Production & Filming · Location-Based Partners",
    title: "Production & Filming",
    badge: "Location-Scoped Quote",
    icon: Camera,
    summary:
      "Execute physical performance or narrative filming where your project belongs through carefully vetted local directors, cinematographers, and camera crews.",
    bullets: [
      "Music video shoots",
      "Cinematic performance videos",
      "Narrative productions",
      "Location-based filming",
      "Director and cinematographer coordination",
      "Local production crew arrangements",
    ],
    ctaLabel: "Request a shoot quote",
    to: "/contact" as const,
    search: { mode: "filming" as const, service: "Music Video Shoot (On-Location Filming)" },
  },
  {
    code: "03",
    eyebrow: "Post-Production · From $50 / finished min",
    title: "Post-Production",
    badge: "Editing Rates or Full Suite",
    icon: Film,
    summary:
      "Pair a coordinated shoot with full studio finishing—or send existing camera originals strictly for editorial pacing, colour grading, graphics, and delivery.",
    bullets: [
      "Music video editing",
      "Colour grading",
      "Motion graphics",
      "Visual effects",
      "Finishing and delivery",
    ],
    ctaLabel: "Request a post quote",
    to: "/contact" as const,
    search: { mode: "editing" as const, service: "Short-Form/Long-Form Editing" },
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

function MusicVideos() {
  const { data } = useSuspenseQuery(pricingQuery);
  const byKey = new Map(data.catalog.map((s) => [s.key, s]));

  return (
    <>
      <PageHero
        eyebrow="Music Video Production & Location-Based Capabilities"
        title="MUSIC VIDEO PRODUCTION & CREATIVE DIRECTION"
      >
        From the initial concept to the final edit, 74 STUDIO helps artists transform their music
        into compelling visual experiences. We develop creative treatments, coordinate production
        and deliver cinematic music videos through our creative team and trusted local production
        partners.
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
          <a href="#production-network" className="btn-line">
            How location production works
          </a>
          <Link to="/pricing" hash="duration-calculator" className="btn-line">
            Estimate post-production
          </Link>
        </div>
      </PageHero>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Core Production Services</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                <span className="text-chrome">Development, filming &amp; post-production</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Work with 74 STUDIO across the full pipeline or hire us specifically for creative
              direction or supplied-footage finishing.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PRODUCTION_SERVICE_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <article
                  key={area.code}
                  className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {area.code} · {area.badge}
                    </p>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold uppercase text-foreground">
                    {area.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {area.summary}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2 border-t border-border/80 pt-5 text-sm text-foreground/85">
                    {area.bullets.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3 pt-2">
                    <Link to={area.to} search={area.search} className="btn-chrome">
                      {area.ctaLabel}
                    </Link>
                    {area.code === "03" && (
                      <Link to="/video-editing" className="btn-line">
                        View editing rates ($50/min)
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div
            className="mt-8 rounded-lg border border-steel/45 bg-background/95 p-6 shadow-card sm:p-7"
            role="note"
            aria-label="Physical production availability and local partner scope"
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-steel" aria-hidden="true" />
              <div className="space-y-2 text-sm leading-relaxed text-foreground/90">
                <p>
                  For projects requiring physical filming, 74 STUDIO can coordinate suitable local
                  production professionals in the client&apos;s location, subject to availability
                  and project requirements. Creative direction, production coordination and
                  post-production can be managed by 74 STUDIO.
                </p>
                <p className="text-xs text-muted-foreground">
                  Local production costs, crew day rates, location fees, and travel arrangements are
                  assessed separately where applicable—never blended deceptively into remote
                  post-production rates.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {PRODUCTION_DELIVERY_CATEGORIES.map((category) => (
              <article
                key={category.code}
                className="flex flex-col rounded-lg border border-border bg-background/70 p-6"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                  Category {category.code}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold uppercase text-foreground">
                  {category.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{category.subtitle}</p>
                <p className="mt-4 flex-1 text-xs leading-relaxed text-foreground/80">
                  {category.note}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="production-network"
        className="w-full scroll-mt-24 border-t border-border bg-background"
        aria-label="Location-based production network workflow"
      >
        <div className="studio-frame py-20 md:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                Production Network · Director-Led Coordination
              </p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                <span className="text-chrome">
                  PRODUCTION WHERE YOU ARE.
                  <br />
                  CREATIVE DIRECTION BY 74 STUDIO.
                </span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-foreground/85">
                Artists should not have to choose between strong creative vision and practical local
                filming. 74 STUDIO develops the creative concept, builds the visual treatment,
                aligns with vetted local production partners and manages post-production to ensure
                the finished project stays cohesive from start to finish.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We partner with carefully selected local directors, cinematographers, and production
                crews based on your city, visual goals, budget, and confirmed partner availability.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  search={{
                    mode: "filming",
                    service: "Full Music Video Production (Direction + Filming + Post)",
                  }}
                  className="btn-chrome"
                >
                  Discuss a location shoot
                </Link>
                <a href="#location-production-faq" className="btn-line">
                  Location FAQ
                </a>
              </div>
            </div>

            <figure className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
              <div className="relative aspect-video overflow-hidden bg-background">
                <img
                  src={remoteProductionNetworkImg}
                  alt="74 STUDIO creative director reviewing live remote on-location camera feed and editing timeline in a dark finishing suite"
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="border-t border-border/80 px-5 py-3.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Creative direction, treatment oversight &amp; post-production managed from 74 STUDIO
                alongside coordinated local filming partners.
              </figcaption>
            </figure>
          </div>

          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTION_NETWORK_STEPS.map((step) => (
              <li
                key={step.number}
                className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel tabular-nums">
                  Step {step.number}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold uppercase text-foreground">
                  {Number(step.number)}. {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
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

      <section
        id="location-production-faq"
        className="w-full scroll-mt-24 border-t border-border bg-card"
        aria-label="Location-Based Production FAQ"
      >
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Location-Based Production FAQ</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
              <span className="text-chrome">How local coordination works</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Honest answers on international shoots, local partner sourcing, and hiring 74 STUDIO
              for editing-only or full-service direction.
            </p>
            <Link to="/music-visuals" className="link-steel mt-6 inline-flex items-center gap-2">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
              Looking for visualizers or lyric videos? →
            </Link>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {LOCATION_PRODUCTION_FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left font-display text-base font-semibold">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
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
