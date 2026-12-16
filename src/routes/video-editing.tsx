import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProjectGrid } from "@/components/ProjectGrid";
import { PageHero } from "@/components/SiteChrome";
import { EditingShowcases } from "@/components/EditingShowcases";
import { EDITING_SERVICES, EDITING_FAQS } from "@/lib/editing-content";
import {
  CREATOR_EDITING_PACKAGES,
  EDITING_SERVICE,
  MUSIC_POST_PRODUCTION_RATES,
} from "@/lib/editing-pricing";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { byCategory, EDITING_NICHES } from "@/lib/portfolio";
import { pageHead, SITE_URL } from "@/lib/site";
import thirtySecondsDemoThumb from "@/assets/thirty-seconds-demo-thumb.jpg";
export const Route = createFileRoute("/video-editing")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "Music Video & Creator Editing Packages | 74 Studio",
      "Music video editing from $50/min ($150 min) plus flat packages for 9:16 social packs ($180), YouTube ($180), podcasts ($350) & retainers ($500/wk, $600/mo).",
      "/video-editing",
      "website",
      {
        image: thirtySecondsDemoThumb,
        imageAlt: "74 Studio — Video Editing & Content Production",
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Video Editing & Content Production",
            serviceType: "Music Video Post-Production, YouTube, Podcast & Short-Form Editing",
            url: `${SITE_URL}/video-editing`,
            provider: { "@id": `${SITE_URL}/#organization` },
            areaServed: { "@type": "Place", name: "Worldwide" },
            description:
              "Music video & promo post-production from $50 per finished minute ($150 minimum engagement), plus flat-rate packages for YouTube (from $180), podcasts 45–90 mins (from $350), 6-clip social packs ($180), Weekly Creator Growth Retainer ($500/week), and Monthly Visual Content Partner ($600/month).",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Video Editing Tracks & Flat Packages",
              itemListElement: [
                ...EDITING_SERVICES.map((service) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: service.name,
                    description: service.description,
                  },
                })),
                ...CREATOR_EDITING_PACKAGES.map((pkg) => ({
                  "@type": "Offer",
                  priceCurrency: "USD",
                  price: String(pkg.priceUsd),
                  description: pkg.description,
                  itemOffered: {
                    "@type": "Service",
                    name: pkg.name,
                  },
                })),
              ],
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: EDITING_FAQS.map(([question, answer]) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: {
                "@type": "Answer",
                text: answer,
              },
            })),
          },
        ],
      },
    ),
  component: Editing,
});
const caps = [
  "Creative pacing and storytelling",
  "Captions and subtitles",
  "Motion graphics and titles",
  "Sound design and audio polish",
  "Colour correction",
  "Visual effects and transitions",
  "Platform-specific formatting",
  "Quality control",
];
const steps = [
  [
    "Project Discovery",
    "Share your footage, format track (Music/Promo vs YouTube/Podcast), references, and brief.",
  ],
  [
    "Creative Editing",
    "The studio handles pacing, captions, motion, colour, and sound polish once deposit and files arrive.",
  ],
  [
    "Review & Refinement",
    "Refine your cut across two consolidated revision rounds within scope (technical fixes are always free).",
  ],
  [
    "Final Delivery",
    "We complete final quality checks and deliver publication-ready masters in the agreed ratios.",
  ],
];
function Editing() {
  const { data } = useSuspenseQuery(pricingQuery);
  const videoService = data.catalog.find((s) => s.key === "video_editing");
  const rateDisplay = videoService
    ? formatServiceRate(videoService, (usd) => formatMoney(usd, "USD"))
    : { amount: "$50", unitLabel: "per finished minute" };
  const [filter, setFilter] = useState("All");
  const projects = byCategory("Editing");
  const selected = filter === "All" ? projects : projects.filter((p) => p.editType === filter);
  return (
    <>
      <PageHero
        eyebrow={`74 STUDIO · Video Editing · Music From ${rateDisplay.amount}/min · Flat Creator Packs`}
        title={
          <>
            Your content.
            <br />
            Our creative touch.
          </>
        }
      >
        <p>
          Clear scopes tailored to your format—never guesswork per-minute math on long-form
          episodes.
        </p>
        <p className="mt-4">
          {videoService?.active !== false && videoService?.price != null
            ? `Music videos and short promos price cleanly at ${rateDisplay.amount} ${rateDisplay.unitLabel ?? "per finished minute"} ($150 min engagement), while YouTube, podcasts, 9:16 packs, and ongoing channels run on predictable flat packages and retainers.`
            : "From music performance cuts and YouTube episodes to short-form social packs and podcasts, choose transparent per-minute music pricing or flat creator packages."}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button asChild className="btn-chrome h-auto whitespace-normal">
            <Link
              to="/pricing"
              search={{ service: "video_editing", track: "music" }}
              hash="duration-calculator"
            >
              Open Duration &amp; Package Calculator
            </Link>
          </Button>
          <Button asChild variant="outline" className="btn-line h-auto">
            <Link to="/contact" search={{ mode: "editing", service: EDITING_SERVICE }}>
              Request a Quote <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </PageHero>

      <section
        id="editing-rates-split"
        className="w-full scroll-mt-24 border-y border-border bg-card"
        aria-label="Two-track video editing rates"
      >
        <div className="studio-frame py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Video Editing · Two Clear Tracks</p>
              <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
                <span className="text-chrome">Clear scopes. Honest quoting.</span>
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              Transparent post-production rates tailored to your format—whether you are finishing a
              3-minute music video or scaling a weekly YouTube channel and podcast.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col rounded-lg border border-border bg-background p-7 shadow-card sm:p-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                01 · Music Video &amp; Promo Post-Production
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                From $50 / finished min
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Supplied-footage cutting, rhythmic pacing, colour grading, and master finishing
                built specifically for recorded music videos, artist promos, and short commercial
                trailers (typically 1–5 minutes; $150 minimum editing engagement, 16:9 master &amp;
                two consolidated revision rounds).
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-border/80 pt-5 text-sm">
                {MUSIC_POST_PRODUCTION_RATES.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <span className="text-foreground/90">• {item.title}</span>
                    <span className="font-mono text-sm font-bold text-steel tabular-nums whitespace-nowrap">
                      {item.rateLabel}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/pricing"
                  search={{ service: "video_editing", track: "music" }}
                  hash="duration-calculator"
                  className="btn-chrome"
                >
                  Open Music Duration Calculator <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>

            <article className="flex flex-col rounded-lg border border-steel/45 bg-background p-7 shadow-card sm:p-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                02 · Creator, YouTube &amp; Podcast Editing
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                Flat Packages &amp; Weekly / Monthly Retainers
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Predictable flat-rate packages designed for YouTubers, podcasters, sports channels,
                independent artists, and content brands—so you never have to worry about per-minute
                math on long-form episodes.
              </p>

              <ul className="mt-6 flex-1 space-y-3.5 border-t border-border/80 pt-5 text-sm">
                {CREATOR_EDITING_PACKAGES.filter((p) => p.id !== "single-short-clip").map((pkg) => (
                  <li
                    key={pkg.id}
                    className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        • {pkg.name}{" "}
                        {pkg.badge && (
                          <span className="ml-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-gold">
                            [{pkg.badge}]
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-sm font-bold text-steel tabular-nums whitespace-nowrap">
                        {pkg.priceSuffix}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {pkg.description}
                      {pkg.id === "short-form-pack" ? ` (${pkg.sublabel}).` : ""}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/pricing"
                  search={{ track: "creator" }}
                  hash="duration-calculator"
                  className="btn-chrome"
                >
                  Book a Creator Package <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/pricing"
                  search={{ track: "creator", pkg: "weekly-creator-retainer" }}
                  hash="duration-calculator"
                  className="btn-line"
                >
                  Start a Retainer
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="editing-services" className="studio-frame scroll-mt-48 py-16">
        <p className="eyebrow">Supplied-footage post-production</p>
        <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">Editing services</h2>
        <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">
          {EDITING_SERVICES.map((s, i) => (
            <article key={s.name} className="border-t border-border pt-6">
              <p className="eyebrow">0{i + 1}</p>
              <h3 className="mt-3 text-2xl font-semibold uppercase">{s.name}</h3>
              <p className="mt-4 text-muted-foreground">{s.description}</p>
              <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                {s.includes.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="h-4 w-4 shrink-0 text-steel" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/pricing"
                search={
                  i === 0
                    ? { service: "video_editing", track: "music" }
                    : {
                        track: "creator",
                        pkg:
                          i === 1
                            ? "youtube-long-form"
                            : i === 2
                              ? "short-form-pack"
                              : i === 3
                                ? "podcast-episode"
                                : "short-form-pack",
                      }
                }
                hash="duration-calculator"
                className="link-steel mt-6 inline-block"
              >
                {i === 0
                  ? `Calculate from ${rateDisplay.amount} / finished min →`
                  : i === 1
                    ? "View YouTube flat packages (From $180) →"
                    : i === 2
                      ? "View Short-Form 6-Clip Pack ($180) →"
                      : i === 3
                        ? "View Podcast flat packages (From $350) →"
                        : "Compare flat & per-minute rates →"}
              </Link>
            </article>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
          This page covers editing for footage you already have. Need creative direction,
          on-location filming, or animated production?{" "}
          <Link to="/music-videos" className="text-steel underline underline-offset-4">
            Explore Music Video Production &amp; Filming →
          </Link>
        </p>
      </section>
      <section className="w-full border-y border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Thoughtful post-production</p>
          <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
            More than just cutting footage.
          </h2>
          <p className="mt-5 max-w-2xl text-muted-foreground">
            Editing brings story, sound and visual quality together. We work through each agreed
            element so your final content feels consistent, purposeful and ready for its platform.
          </p>
          <ul className="mt-10 grid gap-6 font-display text-xl sm:grid-cols-2 lg:grid-cols-4">
            {caps.map((c) => (
              <li key={c} className="border-t border-steel/40 pt-4">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="studio-frame py-20">
        <p className="eyebrow">A reliable production workflow</p>
        <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
          From brief to final frame.
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t border-border pt-6">
              <p className="text-4xl font-bold text-chrome tabular-nums">0{i + 1}</p>
              <h3 className="mt-5 text-xl font-semibold">
                0{i + 1} — {t}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <EditingShowcases />
      <section id="editing-work" className="studio-frame py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">Every frame counts.</h2>
          </div>
          <div className="flex flex-wrap gap-6">
            <Link
              to="/pricing"
              search={{ service: "video_editing" }}
              hash="duration-calculator"
              className="link-steel"
            >
              Estimate your project →
            </Link>
            <Link to="/portfolio" className="link-steel">
              Full portfolio →
            </Link>
          </div>
        </div>
        <div className="my-8 flex flex-wrap gap-2" aria-label="Filter editing work">
          {EDITING_NICHES.map((f) => {
            const count =
              f === "All" ? projects.length : projects.filter((p) => p.editType === f).length;
            return (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className="min-h-10 shrink-0 whitespace-nowrap"
              >
                {f}{" "}
                <span className="ml-1.5 text-xs opacity-75 tabular-nums" aria-hidden="true">
                  ({count})
                </span>
              </Button>
            );
          })}
        </div>
        {selected.length ? (
          <ProjectGrid projects={selected} initialLimit={12} pageSize={12} />
        ) : (
          <p className="border-y border-border py-12 text-muted-foreground">
            No published {filter.toLowerCase()} projects in this selection yet. Choose All to view
            every video editing project, or{" "}
            <Link
              to="/contact"
              search={{ service: EDITING_SERVICE }}
              className="text-steel underline"
            >
              request a quote
            </Link>{" "}
            for your {filter.toLowerCase()} brief.
          </p>
        )}
      </section>
      <section className="w-full border-t border-border">
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Questions & Workflow</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
              Editing questions, answered.
            </h2>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {EDITING_FAQS.map(([q, a]) => (
              <AccordionItem value={q} key={q}>
                <AccordionTrigger className="text-left">{q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Your next edit</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-bold uppercase md:text-5xl">
            Let's give your content a creative touch.
          </h2>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild className="btn-chrome h-auto whitespace-normal">
              <Link to="/contact" search={{ service: EDITING_SERVICE }}>
                Request an Editing Quote <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="outline" className="btn-line h-auto">
              <Link to="/pricing" hash="service-pricing">
                Explore studio pricing
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
