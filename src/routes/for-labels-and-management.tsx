import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, FolderCheck, Lock, Users } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { StudioOperationsSection } from "@/components/StudioOperationsSection";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import {
  ExecutiveResourcesBar,
  LabelDeliverySpecsSection,
  RemoteFilmingAssuranceSection,
} from "@/components/LabelAssuranceBand";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/for-labels-and-management")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "For Record Labels & Artist Management | 74 Studio",
      "Visual production for artists, labels and management teams: multi-artist filming, visualizers, artwork and NDA delivery schedules.",
      "/for-labels-and-management",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Visual Production for Record Labels & Artist Management",
          serviceType: "Music Video Production, Release Rollout Visuals & Cover Artwork",
          url: `${SITE_URL}/for-labels-and-management`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Coordinated music video shoots, post-production, visualizers, lyric videos, and human-designed cover artwork built for record labels and artist management rosters.",
        },
      },
    ),
  component: ForLabelsAndManagement,
});

const PILLARS = [
  {
    icon: Users,
    eyebrow: "01 · Multi-Artist Continuity",
    title: "Consistent release direction",
    detail:
      "Assign one creative director across single drops, EP eras, and album cycles while matching specialized editors, animators, and remote shoot crews to each artist's sonic lane.",
  },
  {
    icon: CalendarClock,
    eyebrow: "02 · Schedule Discipline",
    title: "Built around release dates",
    detail:
      "Clear milestone approvals covering treatments, shoot schedules, rough cuts, and vertical promo deliveries so assets arrive ahead of DSP pitching deadlines.",
  },
  {
    icon: Lock,
    eyebrow: "03 · NDA Confidentiality",
    title: "Unreleased track protection",
    detail:
      "Private audio masters, vocal stems, cover art concepts, and raw filming assets remain strictly NDA-protected inside our controlled studio pipeline.",
  },
  {
    icon: FolderCheck,
    eyebrow: "04 · Remote Worldwide",
    title: "Shoot where artists are",
    detail:
      "Coordinate on-location filming through trusted local camera professionals working remotely with 74 STUDIO direction—no unnecessary agency overhead.",
  },
] as const;

const DELIVERABLES = [
  "On-location music video shoots coordinated to artist locations",
  "Creative treatments, moodboards & storyboard approvals for roster teams",
  "Complete single visual suites: human-designed cover art, video & promo cuts",
  "YouTube visualizers, Spotify Canvas 9:16 loops & beat-synced lyric videos",
  "Post-production finishing, grading & vertical teaser packs for supplied footage",
] as const;

const LABEL_FAQS: readonly [string, string][] = [
  [
    "How do labels coordinate shoots across multiple cities or artist locations?",
    "Our creative director handles pre-production, treatments, and visual coordination remotely while collaborating with vetted local production professionals in the city or region where each artist wants to shoot.",
  ],
  [
    "Can we book an integrated package per single or across a quarterly calendar?",
    "Yes. Commission individual singles, book our $450 Complete Single Release Suite ($80 human-designed cover art, artwork-driven visualizer, vertical loop & 4 promo cutdowns—non-filming scope), lock a $600/month Visual Content Partner retainer, or request a tailored multi-release quotation.",
  ],
  [
    "How do approvals and revisions work for management teams?",
    "One primary director oversees every deliverable and shares structured milestone previews. Feedback is consolidated cleanly across two revision rounds within scope (one consolidated pass per batch on monthly visual retainers) so notes from managers and artists are applied cleanly.",
  ],
  [
    "What measures protect unreleased music and pre-release artwork?",
    "All unreleased mixes, stems, rough filming dailies, and unreleased cover graphics stay strictly confidential under NDA protection and are never published before official release clearance.",
  ],
];

function ForLabelsAndManagement() {
  return (
    <>
      <PageHero
        eyebrow="For Record Labels & Artist Management"
        title={
          <>
            Visual production for artists,
            <br />
            labels &amp; management teams.
          </>
        }
      >
        Keep every release rollout cohesive—from creative treatments and remotely coordinated
        filming to post-production, visualizers, lyric motion, and human-designed artwork—managed
        through a single director-led production pipeline.
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/contact" search={{ mode: "partner", call: "15min" }} className="btn-chrome">
            Book a 15-min discovery call
          </Link>
          <a
            href="/74-studio-label-capabilities-deck.pdf"
            download="74-studio-label-capabilities-deck.pdf"
            className="btn-line"
          >
            Download Capabilities Deck (PDF)
          </a>
        </div>
      </PageHero>

      <ExecutiveResourcesBar />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Operational fit</p>
          <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
            <span className="text-chrome">Built for release calendars</span>
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {PILLARS.map((item) => {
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
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Roster Scope</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl">
              <span className="text-chrome">Everything needed per release</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Avoid coordinating separate freelance editors, artwork illustrators, and shoot
              contacts on every track drop. 74 STUDIO unifies release visuals into structured,
              quote-transparent deliverables.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/contact" search={{ mode: "partner" }} className="btn-chrome">
                Discuss roster partnership
              </Link>
              <Link to="/pricing" className="btn-line">
                Review rates &amp; suites
              </Link>
            </div>
          </div>
          <ul className="space-y-3 rounded-lg border border-border bg-card p-7 text-sm">
            {DELIVERABLES.map((item) => (
              <li key={item} className="border-b border-border/70 pb-3 last:border-b-0 last:pb-0">
                — {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <RemoteFilmingAssuranceSection />

      <LabelDeliverySpecsSection />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid items-center gap-10 py-16 md:grid-cols-[260px_minmax(0,1fr)] md:gap-12">
          <div className="relative overflow-hidden rounded-lg border border-border bg-black shadow-card">
            <img
              src="/assets/aistudio/IMG-20261207-WA0007_1__536c5a44.jpg"
              alt="John Peter — Founder & Creative Director at 74 STUDIO"
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover object-top contrast-[1.04]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,oklch(0.08_0.008_255_/_0.72)_100%)]"
              aria-hidden="true"
            />
          </div>
          <div>
            <p className="eyebrow">Direct Creative Leadership · Director&apos;s Vision</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
              Accountability from treatment to master export
            </h2>
            <blockquote className="mt-4 border-l-2 border-steel pl-4 text-base italic leading-relaxed text-foreground/90">
              “I&apos;m John Peter, founder and creative director of 74 STUDIO. We started with one
              belief: great music deserves visuals with real cinematic weight—not rushed,
              last-minute templates. Today we serve independent artists, record labels, management
              teams, and creative agencies worldwide—handling creative direction, remotely
              coordinated live-action shoots, 2D and 3D animation, visualizers, video editing, and
              100% human-designed cover artwork under one roof. Every project stays director-led
              from treatment to final master, so your release shows up strong everywhere listeners
              find you.”
            </blockquote>
            <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              John Peter · Founder &amp; Creative Director, 74 STUDIO
            </p>
          </div>
        </div>
      </section>

      <StudioOperationsSection variant="compact" />

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Management &amp; Label FAQ</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
              <span className="text-chrome">How teams work with us</span>
            </h2>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {LABEL_FAQS.map(([q, a]) => (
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

      <ClosingCta title="Ready to align visuals across your roster?" cta="Submit a label brief" />
    </>
  );
}
