import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Film, Play, Share2 } from "lucide-react";
import hero from "@/assets/hero-chrome.jpg";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProjectGrid, ProjectLightboxModal } from "@/components/ProjectGrid";
import { StudioMetricsBanner } from "@/components/StudioMetricsBanner";
import { ClientCreditsStrip } from "@/components/ClientCreditsStrip";
import { CaseStudiesSection } from "@/components/CaseStudiesSection";
import { StudioOperationsSection } from "@/components/StudioOperationsSection";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import { ClosingCta } from "@/components/SiteChrome";
import { FestiveLights, HeroPromo, OfferStrip, Snowfall } from "@/components/Festive";
import {
  HOME_MUSIC_TABS,
  STUDIO_SHOWREEL,
  homeMusicShowcaseProjects,
  matchesMusicShowcaseTab,
  type HomeMusicTab,
} from "@/lib/portfolio";
import { coverArtToProject } from "@/lib/cover-art";
import { coverArtQuery } from "@/lib/cover-art-query";
import { testimonialsQuery } from "@/lib/testimonials-query";
import { PRODUCTION_DELIVERY_CATEGORIES } from "@/lib/studio-credibility";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(testimonialsQuery),
      context.queryClient.ensureQueryData(coverArtQuery),
    ]);
  },
  head: () =>
    pageHead(
      "74 Studio | Music Video Production & Visual Studio",
      "Music video production, filming, editing, visualizers and release content for independent artists, record labels and creative teams worldwide.",
      "/",
      "website",
      {
        image: hero,
        imageAlt: "74 Studio — Music Video Production & Visual Content Studio",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: "74 Studio | Music Video Production & Visual Studio",
          description:
            "Music video production, filming, editing, visualizers and release content for independent artists, record labels and creative teams worldwide.",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          mainEntity: {
            "@type": "OfferCatalog",
            name: "74 Studio Music Production Services",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Music Video Production & Filming",
                  url: `${SITE_URL}/music-videos`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Music Video Editing & Post-Production",
                  url: `${SITE_URL}/video-editing`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Music Visualizers & Lyric Videos",
                  url: `${SITE_URL}/music-videos`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Human-Designed Album Cover Artwork",
                  url: `${SITE_URL}/album-cover-artwork`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Complete Single Release Promo Content",
                  url: `${SITE_URL}/single-release-promo`,
                },
              },
            ],
          },
        },
      },
    ),
  component: Home,
});

const CAPABILITIES = [
  {
    title: "Concept to final cut",
    detail: "Creative direction, on-location filming, 2D/3D animation & finishing",
  },
  {
    title: "Multi-format release",
    detail: "16:9 widescreen masters, 9:16 vertical cuts, Canvas & teasers",
  },
  {
    title: "Remote or on-location",
    detail: "Flexible workflows for independent artists, labels & agencies",
  },
  {
    title: "Director-led oversight",
    detail: "Dedicated specialists with unreleased-track NDA protection",
  },
] as const;

const SECONDARY_SERVICES = [
  {
    n: "02",
    t: "Music Video Editing & Post-Production",
    d: "Supplied-footage cutting, colour correction and grading, visual effects, and rhythmic master delivery for artists and channels.",
    to: "/video-editing",
  },
  {
    n: "03",
    t: "Music Visualizers & Lyric Videos",
    d: "Designed visualizers, kinetic lyric direction, and Spotify Canvas loops shaped around your artwork and track dynamics.",
    to: "/music-visuals",
  },
  {
    n: "04",
    t: "Release Artwork & Visual Identity",
    d: "100% human-designed single, EP, and album covers crafted to anchor your release visuals—never AI-generated.",
    to: "/release-artwork",
  },
  {
    n: "05",
    t: "Promotional Video Content",
    d: "Short-form 9:16 teasers, trailers, and multi-asset single release packages that keep momentum running after drop day.",
    to: "/single-release-promo",
  },
] as const;

const AUDIENCES = [
  {
    eyebrow: "01 · Independent Artists",
    title: "Artists with active releases",
    summary:
      "Bring a single concept, demo, or existing footage and leave with a directed music video, visualizers, artwork, and vertical campaign clips.",
    bullets: [
      "On-location shoots, 2D/3D animation, or post-production",
      "Transparent rates on editing, animation & release assets",
      "Simple brief path—even when your concept is still early",
    ],
    ctaLabel: "Explore music services",
    to: "/music-videos" as const,
  },
  {
    eyebrow: "02 · Record Labels & Managers",
    title: "Multi-artist release teams",
    summary:
      "Consistent visual direction, campaign rollouts, and dependable post-production across multiple artists, singles, and release calendars.",
    bullets: [
      "Coordinated multi-asset suites per single or EP drop",
      "Confidential handling of unreleased tracks & footage under NDA",
      "Single creative point of contact from treatment to master",
    ],
    ctaLabel: "Explore label solutions",
    to: "/for-labels-and-management" as const,
  },
  {
    eyebrow: "03 · Music Agencies",
    title: "Promotional & marketing partners",
    summary:
      "Dependable external production and post-production capacity for tight release schedules, motion teasers, and social campaign deliverables.",
    bullets: [
      "Visualizers, short-form promos, editing & creative production",
      "Clear brief handoffs, milestone reviews & defined deliverables",
      "Project-based or recurring agreements scoped cleanly",
    ],
    ctaLabel: "Explore agency partnership",
    to: "/creative-production-partner" as const,
  },
] as const;

const RELEASE_SYSTEM = [
  {
    step: "01",
    title: "Main Music Video",
    detail:
      "Lead visual storytelling built through on-location filming, 2D/3D animation, AI-assisted direction, or supplied-footage post-production.",
  },
  {
    step: "02",
    title: "Visualizer & Canvas",
    detail:
      "Dedicated listening visuals and seamless streaming loops keeping YouTube tracks and Spotify playback visually cohesive.",
  },
  {
    step: "03",
    title: "Release Teasers",
    detail:
      "Focused 15–30 second trailers and behind-the-scenes cuts engineered for pre-save announcements and release-week momentum.",
  },
  {
    step: "04",
    title: "Social Formats",
    detail:
      "Clean 9:16 vertical adaptations, lyric cut-downs, and hook clips ready for Reels, TikTok, and Shorts.",
  },
] as const;

const PROCESS_STAGES = [
  {
    step: "01",
    title: "Discovery",
    detail:
      "Share your track, lyrics, visual references, target release window, and project goals.",
  },
  {
    step: "02",
    title: "Direction",
    detail:
      "Align on visual treatment, concept or shoot plan, deliverables, quote, and schedule before rolling.",
  },
  {
    step: "03",
    title: "Production & Filming",
    detail:
      "Execute on-location filming, animation, visual design, or supplied-footage editing with milestone check-ins.",
  },
  {
    step: "04",
    title: "Refinement",
    detail:
      "Review progress cuts cleanly with structured feedback across two consolidated revision rounds within agreed scope.",
  },
  {
    step: "05",
    title: "Delivery",
    detail:
      "Receive colour-graded, audio-balanced masters exported across every agreed horizontal, vertical, and cover format.",
  },
] as const;

const HOME_FAQS: readonly [string, string][] = [
  [
    "Does 74 STUDIO handle full music video production or only editing?",
    "Both. We operate across Remote Creative & Post-Production, On-Location Production, and Full-Service Production—combining creative direction, location-based filming partnerships (subject to location and confirmed local availability), 2D/3D animation, editing, visualizers, YouTube & podcast packages, and $80 human-designed release artwork.",
  ],
  [
    "How does pricing differ across music videos, editing, and YouTube or podcast packages?",
    "Supplied-footage music editing starts at $50/min ($150 min), AI visuals at $80/min, 2D animation at $250/min, and 3D music videos at $350/min. YouTube & podcast episodes use flat rates ($180–$350, $180 6-clip packs, $500/wk & $600/mo retainers), while visualizers ($120), cover art ($80), and the non-filming Single Release Suite ($450) carry fixed prices. Physical filming, local crew, and travel arrangements are assessed separately.",
  ],
  [
    "Can I hire 74 STUDIO for a shoot outside Nigeria or only where you have local crews?",
    "74 STUDIO works internationally. We do not maintain permanent filming crews in every city—instead, depending on project scope, location, and confirmed availability, we vet and coordinate suitable local directors, cinematographers, and production professionals while managing creative direction and post-production directly.",
  ],
  [
    "How are unreleased tracks and raw shoot files handled?",
    "All unreleased masters, stems, artwork concepts, and supplied footage stay confidential inside our director-led workflow under NDA protection until your release goes live.",
  ],
  [
    "Do you turn one video project into vertical promo clips and teasers?",
    "Yes. Every music video or shoot can be extended into a coordinated release content system covering teasers, vertical 9:16 social clips, Spotify Canvas loops, and behind-the-scenes edits when footage is available.",
  ],
];

function Home() {
  const { data: testimonialsData } = useSuspenseQuery(testimonialsQuery);
  const { data: coverArtData } = useSuspenseQuery(coverArtQuery);

  const featuredMusic = useMemo(() => {
    const coverArtProjects = coverArtData.items
      .filter((item) => item.visible)
      .map(coverArtToProject);
    return homeMusicShowcaseProjects(coverArtProjects);
  }, [coverArtData]);

  const [filter, setFilter] = useState<HomeMusicTab>("All Music");
  const [showreelOpen, setShowreelOpen] = useState(false);

  const visibleFeatured = useMemo(
    () => featuredMusic.filter((p) => matchesMusicShowcaseTab(p, filter)),
    [featuredMusic, filter],
  );

  return (
    <>
      <section className="relative isolate flex min-h-[84vh] items-end overflow-hidden">
        <img
          src={hero}
          alt="Sculptural chrome forms lit in a dark studio"
          width={1920}
          height={1088}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-75"
        />
        <div className="bg-fade absolute inset-0 -z-10" />
        <div className="bg-side-fade absolute inset-0 -z-10" />
        <div className="festive-glow absolute inset-0 -z-10" aria-hidden="true" />
        <Snowfall />
        <div className="studio-frame grid items-end gap-10 pb-16 pt-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 lg:pb-20">
          <div className="min-w-0">
            <p className="eyebrow">
              74 STUDIO · Music Video Production &amp; Location-Based Partner Network
            </p>
            <h1 className="mt-5 text-5xl font-extrabold uppercase leading-[0.94] sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              <span className="text-chrome">Music deserves</span>
              <br />
              <span className="text-gold-shine">a visual identity.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-foreground/90">
              We develop and produce cinematic music visuals, from the first creative idea to the
              final frame. Through our creative direction, post-production expertise and
              location-based production partnerships, we help artists and music teams bring their
              visual ideas to life.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#selected-music-work" className="btn-chrome whitespace-nowrap shrink-0">
                Explore Our Work
              </a>
              <Link to="/contact" className="btn-line whitespace-nowrap shrink-0">
                Discuss Your Project
              </Link>
              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="btn-line inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current text-gold" />
                Watch Showreel (60s)
              </button>
              <Link
                to="/showreel"
                className="btn-line inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Share2 className="h-3.5 w-3.5 text-steel" aria-hidden="true" />
                Share Showreel
              </Link>
            </div>
          </div>
          <HeroPromo />
        </div>
      </section>

      <section className="border-y border-border bg-card/70" aria-label="Production capabilities">
        <div className="studio-frame grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {CAPABILITIES.map((item) => (
            <div key={item.title} className="py-5 sm:px-5 sm:first:pl-0 sm:last:pr-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-steel">
                {item.title}
              </p>
              <p className="mt-1.5 text-sm leading-snug text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <ClientCreditsStrip />

      <section id="selected-music-work" className="studio-frame scroll-mt-24 py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Selected Music Work · Featured Subset</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              Visuals built around sound{" "}
              <span className="text-gold" aria-hidden="true">
                ✦
              </span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Curated homepage selection across music videos, animation, visualizers, and cover art
              from our 70+ piece archive.
            </p>
          </div>
          <Link to="/portfolio" className="btn-line">
            View full portfolio archive
          </Link>
        </div>
        <div
          className="mb-10 flex flex-wrap items-center gap-2 border-b border-border pb-6"
          role="tablist"
          aria-label="Filter selected music work"
        >
          {HOME_MUSIC_TABS.map((tab) => {
            const count = featuredMusic.filter((p) => matchesMusicShowcaseTab(p, tab)).length;
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab)}
                className="shrink-0 whitespace-nowrap rounded-md border border-border bg-card/80 px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-foreground/85 transition hover:border-steel aria-selected:border-steel aria-selected:bg-steel-soft aria-selected:text-foreground"
              >
                {tab}{" "}
                <span className="ml-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
        <ProjectGrid projects={visibleFeatured} initialLimit={6} pageSize={6} />
      </section>

      <section className="cv-auto w-full border-y border-border bg-card">
        <FestiveLights />
        <div className="studio-frame py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">What we create</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                From initial idea to finished video
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              We don’t just edit music videos. We develop treatments, coordinate filming, animate
              worlds, and finish complete release visuals under one roof.
            </p>
          </div>

          <div className="mt-8">
            <OfferStrip text="Seasonal Studio Offer: 10% off eligible post-production and design rates booked before January 10, 2027 (reflected in your quotation)." />
          </div>

          <article className="mt-10 rounded-lg border border-steel/45 bg-background p-7 shadow-card sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  01 · Flagship Production Capability
                </p>
                <h3 className="mt-3 font-display text-3xl font-bold uppercase sm:text-4xl">
                  <span className="text-chrome">
                    Music Video Production &amp; Creative Direction
                  </span>
                </h3>
                <p className="mt-4 text-base leading-relaxed text-foreground/85">
                  From creative treatments and shot planning to coordinated on-location filming via
                  vetted local directors and cinematographers, cinema post-production, and 2D/3D
                  animation—74 STUDIO retains unified direction and finishing across every frame.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/music-videos" className="btn-chrome">
                    Explore music video production
                  </Link>
                  <Link
                    to="/contact"
                    search={{ mode: "filming", service: "Music Video Shoot (On-Location Filming)" }}
                    className="btn-line"
                  >
                    Request a shoot quote
                  </Link>
                </div>
              </div>
              <ul className="space-y-2.5 border-t border-border pt-6 text-sm text-foreground/85 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <li className="border-b border-border/70 pb-2">
                  — On-location filming coordinated with vetted local crews (subject to location
                  &amp; confirmed partner availability)
                </li>
                <li className="border-b border-border/70 pb-2">
                  — Creative direction, treatments, moodboards &amp; shot planning
                </li>
                <li className="border-b border-border/70 pb-2">
                  — Cinematic editing, colour grading, VFX &amp; master finishing
                </li>
                <li>— 3D, 2D illustrated &amp; clearly labeled AI-assisted worlds</li>
              </ul>
            </div>
          </article>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {PRODUCTION_DELIVERY_CATEGORIES.map((category) => (
              <article
                key={category.code}
                className="flex flex-col rounded-lg border border-border bg-background/95 p-6 shadow-card"
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                  {category.code} · {category.subtitle}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                  {category.title}
                </h3>
                <ul className="mt-4 flex-1 space-y-2 border-t border-border/70 pt-4 text-sm text-foreground/85">
                  {category.items.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
                  {category.note}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-background/70 px-5 py-3.5 text-xs text-muted-foreground">
            <span>
              Physical production availability depends on location, project requirements, and
              confirmed local production arrangements. Local shoot, crew, and travel costs are
              assessed separately where applicable.
            </span>
            <Link
              to="/music-videos"
              hash="production-network"
              className="link-steel shrink-0 font-display font-semibold uppercase tracking-[0.12em]"
            >
              See production network workflow →
            </Link>
          </div>

          <div className="mt-8 divide-y divide-border border-y border-border">
            {SECONDARY_SERVICES.map((s) => (
              <Link
                key={s.n}
                to={s.to}
                className="group grid items-baseline gap-4 px-2 py-8 transition hover:bg-steel-soft md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)_32px]"
              >
                <span className="eyebrow">{s.n}</span>
                <span className="font-display text-2xl font-semibold uppercase transition group-hover:text-steel md:text-3xl">
                  {s.t}
                </span>
                <span className="text-muted-foreground">{s.d}</span>
                <span
                  className="hidden text-2xl text-steel transition group-hover:translate-x-1 md:block"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="cv-auto studio-frame py-24" aria-label="Who we work with">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Who we work with</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              <span className="text-chrome">Built for release teams</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Whether commissioning a single debut video or managing a multi-artist roster, our
            workflow adapts cleanly to your release timeline.
          </p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {AUDIENCES.map((group) => (
            <article
              key={group.eyebrow}
              className="flex flex-col rounded-lg border border-border bg-card p-7 shadow-card"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                {group.eyebrow}
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-foreground">
                {group.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{group.summary}</p>
              <ul className="mt-5 flex-1 space-y-2 border-t border-border/70 pt-4 text-sm text-foreground/85">
                {group.bullets.map((b) => (
                  <li key={b}>— {b}</li>
                ))}
              </ul>
              <Link
                to={group.to}
                className="link-steel mt-6 inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.12em]"
              >
                {group.ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <CaseStudiesSection />

      <section className="cv-auto w-full border-y border-border bg-card">
        <div className="studio-frame py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Release content system</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                <span className="text-chrome">One shoot. Complete rollout.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Every flagship video can feed your entire release cycle—giving tracks cohesive visuals
              across streaming, YouTube, and vertical feeds.
            </p>
          </div>
          <ol className="mt-12 grid divide-y divide-border rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {RELEASE_SYSTEM.map((item) => (
              <li key={item.step} className="p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel tabular-nums">
                  {item.step}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold uppercase text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cv-auto w-full bg-background">
        <div className="studio-frame pt-24 pb-8">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
            From brief to final delivery
          </h2>
          <ol className="mt-10 grid divide-y divide-border rounded-lg border border-border bg-card sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {PROCESS_STAGES.map((stage) => (
              <li key={stage.step} className="p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel tabular-nums">
                  {stage.step}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold uppercase text-foreground">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stage.detail}</p>
              </li>
            ))}
          </ol>
        </div>
        <StudioOperationsSection variant="compact" />
      </section>

      <StudioMetricsBanner />

      <TestimonialsCarousel reviews={testimonialsData.reviews} />

      <section className="cv-auto w-full border-t border-border bg-card">
        <div className="studio-frame py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Pricing & Quotations</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
                <span className="text-chrome">Clear scopes. Honest quoting.</span>
              </h2>
            </div>
            <Link to="/pricing" className="btn-line">
              View all rates &amp; calculator
            </Link>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            <article className="flex flex-col rounded-lg border border-steel/45 bg-background p-7 shadow-card">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                Filming &amp; Full Production
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase">Request a Quote</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                Music video shoots, creative direction, pre-production treatments, and combined
                production + promo packages are quoted transparently per brief and shoot scope.
              </p>
              <Link
                to="/contact"
                search={{
                  mode: "filming",
                  service: "Full Music Video Production (Direction + Filming + Post)",
                }}
                className="btn-chrome mt-6 w-full justify-center"
              >
                Request a production quote
              </Link>
            </article>
            <article className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                Post-Production &amp; Animation
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase tabular-nums">
                From $50 / min
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                Supplied-footage editing ($50/min), AI-assisted visuals ($80/min), 2D animation
                ($250/min), and 3D music videos ($350/min) calculated per finished runtime.
              </p>
              <Link
                to="/pricing"
                hash="duration-calculator"
                className="btn-line mt-6 w-full justify-center"
              >
                Open duration calculator
              </Link>
            </article>
            <article className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                Artwork, Visualizers &amp; Flat Packages
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold uppercase tabular-nums">
                $80 – $450 Suites
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                $80 Human-Designed Cover Art, $120 Visualizers, $180 Short-Form 6-Clip &amp; YouTube
                packs, $350 Podcasts, $450 Non-Filming Single Release Suite (cover art, visualizer,
                loop &amp; 4 cutdowns), plus $500/wk &amp; $600/mo retainers.
              </p>
              <Link to="/pricing" className="btn-line mt-6 w-full justify-center">
                Compare packages &amp; retainers
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="cv-auto w-full border-t border-border bg-background">
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Production FAQ</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Questions answered</span>
            </h2>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {HOME_FAQS.map(([q, a]) => (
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

      <StudioGuaranteesBand />

      <ClosingCta
        title="We don't just edit music videos. We bring them to life."
        cta="Start your project"
      />

      <ProjectLightboxModal
        project={showreelOpen ? STUDIO_SHOWREEL : null}
        onClose={() => setShowreelOpen(false)}
      />
    </>
  );
}
