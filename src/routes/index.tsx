import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Play } from "lucide-react";
import hero from "@/assets/hero-chrome.jpg";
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
  SHOWCASE_TABS,
  STUDIO_SHOWREEL,
  homeShowcaseProjects,
  matchesShowcaseTab,
  type ShowcaseTab,
} from "@/lib/portfolio";
import { coverArtToProject } from "@/lib/cover-art";
import { coverArtQuery } from "@/lib/cover-art-query";
import { testimonialsQuery } from "@/lib/testimonials-query";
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
      "74 Studio | Creative Video Production & Editing Studio",
      "Independent creative studio delivering video editing, music videos, animation, cover art and brand visuals for creators, artists and brands worldwide.",
      "/",
      "website",
      {
        image: hero,
        imageAlt: "74 Studio — Creative Video Production & Editing Studio",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: "74 Studio | Creative Video Production & Editing Studio",
          description:
            "Independent creative studio delivering video editing, music videos, animation, cover art and brand visuals for creators, artists and brands worldwide.",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          mainEntity: {
            "@type": "OfferCatalog",
            name: "74 Studio Production Services",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Video Editing & Content Production",
                  url: `${SITE_URL}/video-editing`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "3D & 2D Music Videos",
                  url: `${SITE_URL}/music-videos`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "UGC & Product Ads",
                  url: `${SITE_URL}/ugc-ads`,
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

const services = [
  {
    n: "01",
    t: "Video Editing & Content Production",
    d: "YouTube, short-form Reels and Shorts, podcasts, streams and brand edits shaped from your footage.",
    to: "/video-editing",
  },
  {
    n: "02",
    t: "3D Music Videos",
    d: "Cinematic 3D worlds and character-driven stories.",
    to: "/music-videos",
  },
  {
    n: "03",
    t: "2D Animation",
    d: "Custom illustrated animation synced to your music.",
    to: "/music-videos",
  },
  {
    n: "04",
    t: "UGC & Product Ads",
    d: "Creator-style ads and product demos for brands.",
    to: "/ugc-ads",
  },
  {
    n: "05",
    t: "Album Cover Artwork",
    d: "Original album and single artwork. 100% human-designed, never AI-generated.",
    to: "/album-cover-artwork",
  },
  {
    n: "06",
    t: "Complete Single Release Promo Content",
    d: "Cover Artwork + Music Video + Short Promo Visualizer. One cohesive visual identity for your release.",
    to: "/single-release-promo",
  },
  {
    n: "07",
    t: "AI Music Videos",
    d: "AI-assisted cinematic visuals and conceptual storytelling.",
    to: "/music-videos",
  },
] as const;

const CAPABILITIES = [
  {
    title: "Multi-format delivery",
    detail: "16:9 YouTube, 9:16 Reels & Shorts, and widescreen masters",
  },
  {
    title: "Complete finishing",
    detail: "Editorial pacing, captions, motion titles, SFX & colour polish",
  },
  {
    title: "One-off or monthly",
    detail: "Single project rates or recurring 4 / 8 / 12-video retainers",
  },
  {
    title: "Human creative direction",
    detail: "Real editorial oversight across every cut and release",
  },
] as const;

function Home() {
  const { data: testimonialsData } = useSuspenseQuery(testimonialsQuery);
  const { data: coverArtData } = useSuspenseQuery(coverArtQuery);
  const featured = useMemo(() => {
    const coverArtProjects = coverArtData.items
      .filter((item) => item.visible)
      .map(coverArtToProject);
    return homeShowcaseProjects(coverArtProjects);
  }, [coverArtData]);

  const [filter, setFilter] = useState<ShowcaseTab>("All");
  const [showreelOpen, setShowreelOpen] = useState(false);
  const visibleFeatured = useMemo(
    () => featured.filter((p) => matchesShowcaseTab(p, filter)),
    [featured, filter],
  );

  return (
    <>
      <section className="relative isolate flex min-h-[82vh] items-end overflow-hidden">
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
            <p className="eyebrow">We turn sound into something you can see.</p>
            <h1 className="mt-5 text-5xl font-extrabold uppercase leading-[0.94] sm:text-6xl md:text-7xl lg:text-[6.25rem]">
              <span className="text-chrome">Your music.</span>
              <br />
              <span className="text-gold-shine">Our visuals.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-foreground/90">
              74 STUDIO is an independent creative studio producing video editing, cinematic music
              videos, 2D and 3D animation, visualizers and brand content for creators, artists and
              brands worldwide.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/portfolio" className="btn-chrome whitespace-nowrap shrink-0">
                Explore our work
              </Link>
              <button
                type="button"
                onClick={() => setShowreelOpen(true)}
                className="btn-line inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5 fill-current text-gold" />
                Watch Showreel (60s)
              </button>
              <Link to="/pricing" className="btn-line whitespace-nowrap shrink-0">
                View pricing
              </Link>
            </div>
          </div>
          <HeroPromo />
        </div>
      </section>

      <section className="border-y border-border bg-card/70" aria-label="Studio capabilities">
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

      <section className="studio-frame py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              Selected works{" "}
              <span className="text-gold" aria-hidden="true">
                ✦
              </span>
            </h2>
          </div>
          <Link to="/portfolio" className="btn-line">
            View all projects
          </Link>
        </div>
        <div
          className="mb-10 flex flex-wrap items-center gap-2 border-b border-border pb-6"
          role="tablist"
          aria-label="Filter selected works"
        >
          {SHOWCASE_TABS.map((tab) => {
            const count = featured.filter((p) => matchesShowcaseTab(p, tab)).length;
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
        <ProjectGrid projects={visibleFeatured} initialLimit={12} pageSize={12} />
      </section>

      <CaseStudiesSection />

      <section className="cv-auto w-full border-y border-border bg-card">
        <FestiveLights />
        <div className="studio-frame py-24">
          <p className="eyebrow">Services</p>
          <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
            What we create
          </h2>
          <div className="mt-8">
            <OfferStrip text="Every service below is eligible this Christmas & New Year. Book before January 10, 2027; the discount is reflected in your quotation." />
          </div>
          <div className="mt-10 divide-y divide-border border-y border-border">
            {services.map((s) => (
              <Link
                key={s.n}
                to={s.to}
                className="group grid items-baseline gap-4 px-2 py-8 transition hover:bg-steel-soft md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)_32px]"
              >
                <span className="eyebrow">{s.n}</span>
                <span className="font-display text-3xl font-semibold uppercase transition group-hover:text-steel md:text-4xl">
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

      <StudioMetricsBanner />

      <TestimonialsCarousel reviews={testimonialsData.reviews} />

      <section className="cv-auto studio-frame grid gap-12 border-t border-border py-28 md:grid-cols-2">
        <h2 className="text-4xl font-bold uppercase leading-tight md:text-6xl">
          <span className="text-chrome">Every track has a visual story.</span>
        </h2>
        <div className="space-y-6 text-lg leading-relaxed text-foreground/85">
          <p>
            We transform music into visual experiences through animation, cinematic storytelling,
            and creative editing.
          </p>
          <p>Every project begins with the sound, the artist, and the story they want to tell.</p>
        </div>
      </section>

      <StudioOperationsSection variant="compact" />

      <StudioGuaranteesBand />

      <ClosingCta title="Let's create something that moves people." cta="Start your project" />

      <ProjectLightboxModal
        project={showreelOpen ? STUDIO_SHOWREEL : null}
        onClose={() => setShowreelOpen(false)}
      />
    </>
  );
}
