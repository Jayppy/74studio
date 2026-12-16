import { createFileRoute, Link } from "@tanstack/react-router";
import { Clapperboard, Handshake, Layers, Workflow } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { ExecutiveResourcesBar, LabelDeliverySpecsSection } from "@/components/LabelAssuranceBand";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/creative-production-partner")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Creative Production Partner for Agencies | 74 Studio",
      "Dependable external filming coordination, music video editing, visualizers and short-form teasers for music marketing and promo agencies.",
      "/creative-production-partner",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Creative Production Partner for Music Agencies",
          serviceType: "External Music Video Production, Post-Production & Campaign Visuals",
          url: `${SITE_URL}/creative-production-partner`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Project-based and recurring music visual production, editing, visualizers, and social campaign assets built for music marketing and artist promotion agencies.",
        },
      },
    ),
  component: CreativeProductionPartner,
});

const PARTNER_PILLARS = [
  {
    icon: Clapperboard,
    eyebrow: "01 · Production Overflow",
    title: "Shoot & edit execution",
    detail:
      "Extend your agency's visual output during packed campaign weeks—covering supplied-footage video edits, motion visualizers, or remotely coordinated music video filming.",
  },
  {
    icon: Workflow,
    eyebrow: "02 · Disciplined Handoffs",
    title: "Structured brief intake",
    detail:
      "Send track assets, campaign timings, and target aspect ratios in a single organized brief. One studio producer tracks milestones cleanly from initial cut to delivery.",
  },
  {
    icon: Layers,
    eyebrow: "03 · Multi-Asset Output",
    title: "Campaign-ready packs",
    detail:
      "Deliver synchronized 16:9 hero cuts, 9:16 vertical ad/Reels edits, kinetic lyric teasers, Spotify Canvas loops, and human-designed artwork when visuals need continuity.",
  },
  {
    icon: Handshake,
    eyebrow: "04 · Clear Agreements",
    title: "Project or recurring scope",
    detail:
      "Engage per campaign or lock predictable white-label monthly/weekly capacity ($500/wk creator engine or $600/mo 8-edit content partner) with two consolidated revision rounds and NDA confidentiality.",
  },
] as const;

const HANDOFF_STEPS = [
  [
    "01 Campaign Brief",
    "Share artist audio, footage or shoot location requirements, specs, and target drop dates.",
  ],
  [
    "02 Scope Confirmation",
    "Agree on exact deliverables, quote or post-production rate, milestone schedule, and NDA terms.",
  ],
  [
    "03 Studio Execution",
    "Director-led production team handles filming coordination, animation, cutting, and grading.",
  ],
  [
    "04 Review & Delivery",
    "Two consolidated revision rounds within scope followed by clean horizontal and vertical masters.",
  ],
] as const;

const AGENCY_FAQS: readonly [string, string][] = [
  [
    "Can we engage 74 STUDIO on individual campaigns or recurring retainers?",
    "Both. Marketing and promo agencies can commission one-off campaigns, book our $600/month Visual Content Partner retainer (8 short-form edits/mo), or arrange custom white-label recurring volume.",
  ],
  [
    "What visual work can your team handle for our agency clients?",
    "We cover supplied-footage music video editing, colour grading, short-form 9:16 promos, release teasers, visualizers, lyric videos, 2D/3D animation, $80 human-designed cover art, and remotely coordinated filming.",
  ],
  [
    "How do turnaround times work on tight campaign schedules?",
    "Supplied-footage edits target 3–5 business days for first cuts once deposit, complete brief, and source footage arrive. Animated videos follow 1–3 week or written milestone schedules.",
  ],
  [
    "How are unreleased tracks and confidential agency briefs protected?",
    "Every project operates under studio NDA protection so audio files, artist footage, and campaign schedules remain strictly private—with zero unapproved portfolio attribution for white-label engagements.",
  ],
];

function CreativeProductionPartner() {
  return (
    <>
      <PageHero
        eyebrow="For Music Marketing & Promotion Agencies"
        title={
          <>
            Your external music
            <br />
            production partner.
          </>
        }
      >
        Dependable creative direction, music video filming coordination, post-production,
        visualizers, and short-form release assets built to help agencies hit demanding music
        campaign deadlines without sacrificing visual craft.
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/contact" search={{ mode: "partner", call: "15min" }} className="btn-chrome">
            Book a 15-min discovery call
          </Link>
          <a
            href="/74-studio-agency-capabilities-deck.pdf"
            download="74-studio-agency-capabilities-deck.pdf"
            className="btn-line"
          >
            Download Agency Capabilities Deck (PDF)
          </a>
        </div>
      </PageHero>

      <ExecutiveResourcesBar audience="agency" />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Agency Support</p>
          <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
            <span className="text-chrome">Built for campaign deadlines</span>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {PARTNER_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.eyebrow}
                  className="rounded-lg border border-border bg-background p-7 shadow-card"
                >
                  <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.eyebrow}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-bold uppercase">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="studio-frame py-20">
        <p className="eyebrow">Workflow &amp; Handoff</p>
        <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl">
          <span className="text-chrome">From brief handoff to clean delivery</span>
        </h2>
        <ol className="mt-10 grid divide-y divide-border rounded-lg border border-border bg-card sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {HANDOFF_STEPS.map(([title, detail]) => (
            <li key={title} className="p-6">
              <h3 className="font-display text-lg font-bold uppercase text-steel">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <LabelDeliverySpecsSection />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Agency FAQ</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
              <span className="text-chrome">Partnership clarity</span>
            </h2>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {AGENCY_FAQS.map(([q, a]) => (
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

      <ClosingCta title="Need a dependable production partner?" cta="Start an agency inquiry" />
    </>
  );
}
