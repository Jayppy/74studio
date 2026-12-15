import { createFileRoute } from "@tanstack/react-router";
import logo from "@/assets/74-studio-logo.webp";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { StudioMetricsBanner } from "@/components/StudioMetricsBanner";
import { ClientCreditsStrip } from "@/components/ClientCreditsStrip";
import { StudioOperationsSection } from "@/components/StudioOperationsSection";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "About 74 Studio | Creative Video Production & Founder Vision",
      "Meet John Peter and 74 Studio. Independent creative production studio delivering music videos, visualizers and cinematic release visuals worldwide.",
      "/about",
      "website",
      {
        image: logo,
        imageAlt: "74 STUDIO chrome emblem",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About 74 Studio & Founder Vision",
          url: `${SITE_URL}/about`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          mainEntity: { "@id": `${SITE_URL}/#organization` },
          description:
            "74 Studio is an independent creative studio led by founder and creative director John Peter, serving creators, artists and brands worldwide.",
        },
      },
    ),
  component: About,
});

const blocks = [
  {
    t: "Studio philosophy",
    d: "Music deserves visuals that feel as intentional as the song. We start with the sound and build outward, so every frame carries the mood of the track.",
  },
  {
    t: "Creative direction",
    d: "Each project gets its own visual language: palette, pacing, camera and texture chosen to match the artist, not a template.",
  },
  {
    t: "Production approach",
    d: "We pair creative direction and remotely coordinated on-location filming with 2D/3D animation, AI-assisted tools, and post-production—matching the medium to the song and release plan.",
  },
  {
    t: "Commitment to artists",
    d: "We work with independent musicians directly, communicate clearly, and treat every release like it matters, because to the artist it does.",
  },
];

function About() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            Independent in spirit.
            <br />
            Cinematic in execution.
          </>
        }
      >
        74 STUDIO is an independent creative studio focused on transforming music and artistic
        identity into compelling visual experiences.
      </PageHero>
      <section className="w-full border-t border-border">
        <div className="studio-frame grid gap-12 py-20 md:grid-cols-2">
          {blocks.map((b) => (
            <div key={b.t}>
              <h2 className="text-2xl font-semibold uppercase">{b.t}</h2>
              <p className="mt-4 text-muted-foreground">{b.d}</p>
            </div>
          ))}
        </div>
      </section>
      <StudioMetricsBanner />
      <ClientCreditsStrip />
      <StudioOperationsSection variant="full" />
      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid items-center gap-12 py-20 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg border border-border bg-black shadow-card">
              <img
                src="/assets/aistudio/john-peter-headshot.jpg"
                alt="John Peter — Founder & Creative Director at 74 STUDIO"
                width={640}
                height={640}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover object-center contrast-[1.04]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,oklch(0.08_0.008_255_/_0.72)_100%)]"
                aria-hidden="true"
              />
            </div>
            <img
              src={logo}
              alt="74 STUDIO chrome emblem"
              width={1200}
              height={400}
              loading="lazy"
              decoding="async"
              className="mx-auto w-56 opacity-90"
            />
          </div>
          <div>
            <p className="eyebrow">Founder / Creative Director · Director&apos;s Vision</p>
            <h2 className="mt-3 text-4xl font-bold uppercase">John Peter</h2>
            <blockquote className="mt-5 border-l-2 border-steel pl-4 text-base italic leading-relaxed text-foreground/90">
              “I&apos;m John Peter, founder and creative director of 74 STUDIO. We started with one
              belief: great music deserves visuals with real cinematic weight—not rushed,
              last-minute templates. Today we serve independent artists, record labels, management
              teams, and creative agencies worldwide—handling creative direction, remotely
              coordinated live-action shoots, 2D and 3D animation, visualizers, video editing, and
              100% human-designed cover artwork under one roof. Every project stays director-led
              from treatment to final master, so your release shows up strong everywhere listeners
              find you.”
            </blockquote>
            <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              John Peter · Founder &amp; Creative Director, 74 STUDIO
            </p>
            <p className="mt-6 eyebrow">Studio standard</p>
            <p className="mt-3 text-muted-foreground">
              Every cover artwork is 100% human-designed, every live shoot is coordinated around an
              approved treatment, and unreleased music stays locked under mutual NDA protection.
            </p>
          </div>
        </div>
      </section>
      <StudioGuaranteesBand />
      <ClosingCta title="Let's build your next visual." cta="Start a project" />
    </>
  );
}
