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
      "About 74 Studio | Creative Video Production",
      "Meet 74 Studio, an independent creative production studio led by John Peter, delivering video editing, music videos and brand visuals worldwide.",
      "/about",
      "website",
      {
        image: logo,
        imageAlt: "74 STUDIO chrome emblem",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About 74 Studio",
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
    d: "We blend 3D, 2D animation, AI-assisted tools and editorial editing, picking the right technique for the story and the release plan.",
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
        <div className="studio-frame grid items-center gap-12 py-20 md:grid-cols-2">
          <img
            src={logo}
            alt="74 STUDIO chrome emblem with metallic portrait"
            width={1200}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full"
          />
          <div>
            <p className="eyebrow">Founder / Creative Director</p>
            <h2 className="mt-3 text-4xl font-bold uppercase">John Peter</h2>
            <p className="mt-5 text-muted-foreground">
              John founded 74 STUDIO to give independent artists access to visuals with real
              cinematic weight. He directs every project personally, from first listen to final
              export.
            </p>
            <p className="mt-6 eyebrow">Brand identity</p>
            <p className="mt-3 text-muted-foreground">
              The sculpted chrome 74 and metallic portrait reflect what we stand for: crafted,
              industrial, and personal at the same time.
            </p>
          </div>
        </div>
      </section>
      <StudioGuaranteesBand />
      <ClosingCta title="Let's build your next visual." cta="Start a project" />
    </>
  );
}
