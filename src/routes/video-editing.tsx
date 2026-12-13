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
import { EDITING_SERVICE } from "@/lib/editing-pricing";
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
      "Video Editing & Content Production | 74 Studio",
      "YouTube, short-form, podcast, gaming and promotional video editing from your footage at $50 per finished minute. Estimate duration and request a quote.",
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
            serviceType: "Video Editing & Post-Production",
            url: `${SITE_URL}/video-editing`,
            provider: { "@id": `${SITE_URL}/#organization` },
            areaServed: { "@type": "Place", name: "Worldwide" },
            description:
              "Supplied-footage video editing for creators, artists and brands priced at $50 per finished minute.",
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Video Editing Categories",
              itemListElement: EDITING_SERVICES.map((service) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: service.name,
                  description: service.description,
                },
              })),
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
    "Share your footage, platform, creative direction, references and requirements.",
  ],
  [
    "Creative Editing",
    "The studio handles editing, pacing, captions, motion, sound and visual refinement according to the agreed scope.",
  ],
  [
    "Review & Refinement",
    "Review the edit and provide consolidated feedback within your included revision allowance.",
  ],
  [
    "Final Delivery",
    "We complete quality checks and deliver the final files in the agreed formats.",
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
        eyebrow={`74 STUDIO · Video Editing · ${rateDisplay.amount} ${rateDisplay.unitLabel ?? ""}`}
        title={
          <>
            Your content.
            <br />
            Our creative touch.
          </>
        }
      >
        <p>
          You are investing in a finished visual asset ready for your release—not counting editing
          hours or raw footage length.
        </p>
        <p className="mt-4">
          {videoService?.active !== false && videoService?.price != null
            ? `Supplied-footage editing for music performances, YouTube, podcasts, and promotional content is priced cleanly at ${rateDisplay.amount} ${rateDisplay.unitLabel ?? "per finished minute"}.`
            : "From long-form YouTube productions to short-form social videos, podcasts and promotional content, we shape your footage into videos ready for your audience."}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button asChild className="btn-chrome h-auto whitespace-normal">
            <Link to="/pricing" search={{ service: "video_editing" }} hash="duration-calculator">
              Calculate Duration Estimate
            </Link>
          </Button>
          <Button asChild variant="outline" className="btn-line h-auto">
            <Link to="/contact" search={{ service: EDITING_SERVICE }}>
              Request a Quote <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </PageHero>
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
                search={{ service: "video_editing" }}
                hash="duration-calculator"
                className="link-steel mt-6 inline-block"
              >
                {videoService?.active !== false && videoService?.price != null
                  ? `Calculate from ${rateDisplay.amount} / finished min →`
                  : "View editing prices →"}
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
