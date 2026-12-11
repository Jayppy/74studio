import { createFileRoute, Link } from "@tanstack/react-router";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { STUDIO_SLAS } from "@/lib/studio-credibility";
import { pageHead, SITE_URL, STUDIO_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Studio Terms, Turnaround SLAs & NDA | 74 Studio",
      "74 Studio service level agreements: 3-5 day editing turnaround, 1-3 week music video delivery, unlimited minor tweaks, and strict NDA protection.",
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
    title: "Published Turnaround Windows (SLAs)",
    body: [
      "Standard video editing projects—including YouTube episodes, Reels, Shorts, podcasts, and supplied-footage promotional cuts—deliver the initial full assembly within 3 to 5 business days of confirmed booking and complete footage delivery.",
      "Custom music video productions (2D animation, 3D direction, AI-assisted narratives, and comprehensive lyric videos) carry a 1 to 3 week delivery schedule depending on runtime and complexity. Exact milestone dates are locked in writing inside your project quotation.",
    ],
  },
  {
    number: "02",
    title: "Unlimited Minor Tweaks & Scope Alignment",
    body: [
      "Every commissioned project includes unlimited minor tweaks within the approved creative brief—covering timing nudges, subtitle typos, audio level balancing, caption placement, and subtle colour polish.",
      "Requests that introduce a wholly new song section, alternate 3D environments, fresh voiceover scripts, or structural concept pivots after sign-off are quoted transparently as an addendum before work proceeds.",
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
        Clear delivery schedules, unlimited minor tweaks within scope, and strict confidentiality
        protection for unreleased music, footage, and brand campaigns.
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
