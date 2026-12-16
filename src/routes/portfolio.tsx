import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useTransition } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectGrid } from "@/components/ProjectGrid";
import { GlobalSkeletonLoader } from "@/components/GlobalSkeletonLoader";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import {
  PORTFOLIO_ORIGIN_FILTERS,
  PROJECTS,
  SHOWCASE_TABS,
  matchesOriginFilter,
  matchesShowcaseTab,
  type PortfolioOriginFilter,
  type ShowcaseTab,
} from "@/lib/portfolio";
import { coverArtToProject } from "@/lib/cover-art";
import { coverArtQuery } from "@/lib/cover-art-query";
import { pageHead, SITE_URL } from "@/lib/site";
import { OfferStrip, Snowfall } from "@/components/Festive";
import thirtySecondsDemoThumb from "@/assets/thirty-seconds-demo-thumb.jpg";

export const Route = createFileRoute("/portfolio")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(coverArtQuery),
  head: () =>
    pageHead(
      "Music Video, Animation & Cover Art Portfolio | 74 Studio",
      "Explore music video productions, 3D and 2D animation, visualizers, lyric videos, video editing and human-designed cover artwork by 74 Studio.",
      "/portfolio",
      "website",
      {
        image: thirtySecondsDemoThumb,
        imageAlt: "74 Studio Portfolio — Selected Works",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "74 Studio Selected Works",
          url: `${SITE_URL}/portfolio`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          description:
            "Curated showcase of 74 Studio music video productions, 2D and 3D animation, visualizers, lyric videos, video editing and human-designed cover art.",
        },
      },
    ),
  component: Portfolio,
});

function Portfolio() {
  const { data: coverArtData } = useSuspenseQuery(coverArtQuery);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("All");
  const [originFilter, setOriginFilter] = useState<PortfolioOriginFilter>("All Work");
  const [isPending, startTransition] = useTransition();

  const allProjects = useMemo(() => {
    const coverArtProjects = coverArtData.items
      .filter((item) => item.visible)
      .map(coverArtToProject);
    return [...PROJECTS, ...coverArtProjects];
  }, [coverArtData]);

  const tabPool = useMemo(
    () => allProjects.filter((p) => matchesOriginFilter(p, originFilter)),
    [allProjects, originFilter],
  );

  const list = useMemo(
    () => tabPool.filter((p) => matchesShowcaseTab(p, activeTab)),
    [tabPool, activeTab],
  );

  return (
    <>
      <div className="relative w-full overflow-x-clip">
        <Snowfall count={8} />
        <PageHero eyebrow="Full Studio Archive · 70+ Works" title="Selected works">
          Our full studio archive organized across six disciplines—Music Video Production, Music
          Video Editing &amp; Post-Production, Creative Direction, Animation &amp; Motion Graphics,
          Release Visual Identity, and Promotional Video Content—with 74 STUDIO&apos;s exact role
          identified on every release.
          <p className="mt-4 text-base">
            Explore our{" "}
            <Link to="/music-videos" className="text-foreground underline underline-offset-4">
              music video production &amp; animation
            </Link>
            ,{" "}
            <Link to="/music-visuals" className="text-foreground underline underline-offset-4">
              visualizers &amp; lyric videos
            </Link>
            ,{" "}
            <Link to="/video-editing" className="text-foreground underline underline-offset-4">
              supplied-footage video editing
            </Link>{" "}
            and{" "}
            <Link to="/release-artwork" className="text-foreground underline underline-offset-4">
              human-designed release artwork
            </Link>
            , or watch &amp; share our{" "}
            <Link to="/showreel" className="text-foreground underline underline-offset-4">
              60-second music showreel
            </Link>
            . More videos live on our{" "}
            <a
              href="https://youtube.com/@prodby74"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              YouTube channel
            </a>
            .
          </p>
        </PageHero>
      </div>
      <section className="studio-frame pb-24">
        <div className="mb-8">
          <OfferStrip text="Love what you see? Get 10% off any project booked before January 10, 2027." />
        </div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by work origin"
          >
            <span className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Origin:
            </span>
            {PORTFOLIO_ORIGIN_FILTERS.map((origin) => {
              const selected = originFilter === origin;
              return (
                <button
                  key={origin}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => startTransition(() => setOriginFilter(origin))}
                  className="shrink-0 whitespace-nowrap rounded-sm border border-border bg-card/70 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/80 transition hover:border-steel aria-pressed:border-steel aria-pressed:bg-steel-soft aria-pressed:text-foreground"
                >
                  {origin}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Concept edits show craft studies clearly marked apart from commissioned client releases.
          </p>
        </div>
        <div
          className="mb-12 flex flex-wrap items-center gap-2 border-b border-border pb-6"
          role="tablist"
          aria-label="Filter portfolio by category"
        >
          {SHOWCASE_TABS.map((tab) => {
            const count = tabPool.filter((p) => matchesShowcaseTab(p, tab)).length;
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => startTransition(() => setActiveTab(tab))}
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
        {isPending ? (
          <GlobalSkeletonLoader variant="portfolio" count={6} />
        ) : list.length ? (
          <ProjectGrid projects={list} initialLimit={15} pageSize={15} />
        ) : (
          <p className="text-muted-foreground">
            No items match this combination of origin filter and category. Try switching Origin back
            to All Work.
          </p>
        )}
      </section>
      <ClosingCta title="Want your track here next?" cta="Start a project" />
    </>
  );
}
