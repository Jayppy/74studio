import { createFileRoute, Link } from "@tanstack/react-router";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { STUDIO_SLAS } from "@/lib/studio-credibility";
import { pageHead, SITE_URL, STUDIO_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Studio Terms, Turnaround SLAs & NDA | 74 Studio",
      "74 Studio service agreements: 3-5 day editing, 1-3 week music video milestones after brief & asset arrival, two revision rounds, and NDA terms.",
      "/terms",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Studio Terms, Turnaround SLAs & NDA Policy | 74 Studio",
          url: `${SITE_URL}/terms`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          description:
            "74 Studio delivery schedules, revision terms, unreleased material NDA commitments, and commercial licensing rules.",
        },
      },
    ),
  component: StudioTermsPage,
});

const CLAUSES = [
  {
    number: "01",
    title: "Conditional Turnaround Windows (SLAs)",
    body: [
      "Standard video editing projects—including YouTube episodes, Reels, Shorts, podcasts, and supplied-footage promotional cuts—deliver the initial full assembly within 3 to 5 business days after confirmed deposit, a complete creative brief, and delivery of all required source footage and audio files.",
      "Custom music video productions (2D animation, 3D direction, AI-assisted visuals, and kinetic lyric videos) target a 1 to 3 week delivery window once deposit, track master, and all required creative assets are received. Complex animation scenes and remotely coordinated live-action filming operate on written milestone schedules confirmed inside your project quotation.",
    ],
  },
  {
    number: "02",
    title: "Two Consolidated Revision Rounds & Error Fixes",
    body: [
      "Every commissioned project includes two consolidated revision rounds within the agreed creative brief—covering timing adjustments, caption/subtitle edits, audio level balancing, and colour polish (monthly visual retainers include one consolidated feedback pass per weekly or monthly batch). Genuine studio technical errors are always corrected free of charge.",
      "Requests that introduce new song sections, alternate 3D environments, fresh voiceover scripts, or structural concept pivots after sign-off are quoted transparently as a scope addendum before additional work proceeds.",
    ],
  },
  {
    number: "03",
    title: "Strict NDA Protection for Unreleased Music & Footage",
    body: [
      "All unreleased audio masters, multi-track stems, unannounced single cover drafts, lyric sheets, and private camera footage shared with 74 STUDIO remain strictly confidential prior to official release.",
      "Files are restricted exclusively to direct production personnel. No unreleased tracks, behind-the-scenes clips, or work-in-progress stills are published on our portfolio or social feeds until your official release date—or ever, if you request permanent non-disclosure.",
    ],
  },
  {
    number: "04",
    title: "Approvals, Delivery Formats & Licensing",
    body: [
      "Upon final approval and balance settlement, 74 STUDIO delivers clean, watermark-free master files calibrated to platform specifications (16:9 YouTube, 9:16 Reels/Shorts/Spotify Canvas, or square print-ready cover art masters).",
      "Clients receive worldwide commercial usage rights for the delivered master visuals across streaming platforms, social campaigns, live performances, and promotional press kits.",
    ],
  },
  {
    number: "05",
    title: "Scheduling, Quotes & Communication",
    body: [
      "Production slots open once your quotation scope and milestone deposit are confirmed. Direct studio communication is maintained throughout production via email or private project thread.",
    ],
  },
] as const;

function StudioTermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal · Studio SLA" title="Studio Terms & Service Guarantees">
        Conditional delivery schedules starting upon brief and asset arrival, two consolidated
        revision rounds within scope, and strict confidentiality for unreleased music and footage.
      </PageHero>

      <section className="border-y border-border bg-card/70" aria-label="Core SLA schedule">
        <div className="studio-frame grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {STUDIO_SLAS.map((item) => (
            <div key={item.id} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-steel tabular-nums">
                {item.metric}
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold uppercase text-foreground">
                {item.title}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="studio-frame py-20">
        <div className="mx-auto max-w-4xl divide-y divide-border border-y border-border">
          {CLAUSES.map((clause) => (
            <article key={clause.number} className="py-10">
              <p className="eyebrow">Section {clause.number}</p>
              <h2 className="mt-2 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                {clause.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
                {clause.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-4xl text-sm text-muted-foreground">
          Questions regarding custom label contracts or dedicated mutual NDA counter-signatures?
          Write directly to{" "}
          <a href={`mailto:${STUDIO_EMAIL}`} className="link-steel font-semibold">
            {STUDIO_EMAIL}
          </a>{" "}
          or review our{" "}
          <Link to="/privacy" className="link-steel">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <ClosingCta title="Ready to lock your production schedule?" cta="Request a quotation" />
    </>
  );
}
