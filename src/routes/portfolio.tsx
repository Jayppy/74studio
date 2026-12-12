import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useTransition } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectGrid } from "@/components/ProjectGrid";
import { GlobalSkeletonLoader } from "@/components/GlobalSkeletonLoader";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { PROJECTS, SHOWCASE_TABS, matchesShowcaseTab, type ShowcaseTab } from "@/lib/portfolio";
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
      "Portfolio: Edits, Music Videos, Cover Art & Ads | 74 Studio",
      "Explore selected video edits, 3D and 2D music videos, animation, human-designed album cover art and commercial product ads created by 74 Studio.",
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
            "Curated showcase of 74 Studio video editing, music videos, 2D and 3D animation, cover art and commercial ad work.",
        },
      },
    ),
  component: Portfolio,
});

function Portfolio() {
  const { data: coverArtData } = useSuspenseQuery(coverArtQuery);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("All");
  const [isPending, startTransition] = useTransition();

  const allProjects = useMemo(() => {
    const coverArtProjects = coverArtData.items
      .filter((item) => item.visible)
      .map(coverArtToProject);
    return [...PROJECTS, ...coverArtProjects];
  }, [coverArtData]);

  const list = useMemo(
    () => allProjects.filter((p) => matchesShowcaseTab(p, activeTab)),
    [allProjects, activeTab],
  );

  return (
    <>
      <div className="relative w-full overflow-x-clip">
        <Snowfall count={8} />
        <PageHero eyebrow="Portfolio" title="Selected works">
          A collection of visuals, stories, cover art, and creative productions from 74 STUDIO.
          <p className="mt-4 text-base">
            Browse our{" "}
            <Link to="/music-videos" className="text-foreground underline underline-offset-4">
              3D, 2D and AI music videos
            </Link>
            ,{" "}
            <Link to="/video-editing" className="text-foreground underline underline-offset-4">
              short-form video edits
            </Link>
            ,{" "}
            <Link
              to="/album-cover-artwork"
              className="text-foreground underline underline-offset-4"
            >
              human-designed cover art
            </Link>{" "}
            and{" "}
            <Link to="/ugc-ads" className="text-foreground underline underline-offset-4">
              UGC and product ads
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
        <div
          className="mb-12 flex flex-wrap items-center gap-2 border-b border-border pb-6"
          role="tablist"
          aria-label="Filter portfolio by category"
        >
          {SHOWCASE_TABS.map((tab) => {
            const count = allProjects.filter((p) => matchesShowcaseTab(p, tab)).length;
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
          <p className="text-muted-foreground">New work in this category is on the way.</p>
        )}
      </section>
      <ClosingCta title="Want your track here next?" cta="Start a project" />
    </>
  );
}
