import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero-chrome.jpg";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ClosingCta } from "@/components/SiteChrome";
import { FestiveLights, HeroPromo, OfferStrip, Snowfall } from "@/components/Festive";
import { homeSelectedWorks } from "@/lib/portfolio";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "74 Studio | Creative Video Production & Editing Studio",
      "Independent creative studio delivering video editing, music videos, animation, cover art and brand visuals for creators, artists and brands worldwide.",
      "/",
      "website",
      {
        image: hero,
        imageAlt: "74 Studio — Creative Video Production & Editing Studio",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: `${SITE_URL}/`,
          name: "74 Studio | Creative Video Production & Editing Studio",
          description:
            "Independent creative studio delivering video editing, music videos, animation, cover art and brand visuals for creators, artists and brands worldwide.",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          mainEntity: {
            "@type": "OfferCatalog",
            name: "74 Studio Production Services",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Video Editing & Content Production",
                  url: `${SITE_URL}/video-editing`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "3D & 2D Music Videos",
                  url: `${SITE_URL}/music-videos`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "UGC & Product Ads",
                  url: `${SITE_URL}/ugc-ads`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Human-Designed Album Cover Artwork",
                  url: `${SITE_URL}/album-cover-artwork`,
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Complete Single Release Promo Content",
                  url: `${SITE_URL}/single-release-promo`,
                },
              },
            ],
          },
        },
      },
    ),
  component: Home,
});

const services = [
  {
    n: "01",
    t: "Video Editing & Content Production",
    d: "YouTube, short-form Reels and Shorts, podcasts, streams and brand edits shaped from your footage.",
    to: "/video-editing",
  },
  {
    n: "02",
    t: "3D Music Videos",
    d: "Cinematic 3D worlds and character-driven stories.",
    to: "/music-videos",
  },
  {
    n: "03",
    t: "2D Animation",
    d: "Custom illustrated animation synced to your music.",
    to: "/music-videos",
  },
  {
    n: "04",
    t: "UGC & Product Ads",
    d: "Creator-style ads and product demos for brands.",
    to: "/ugc-ads",
  },
  {
    n: "05",
    t: "Album Cover Artwork",
    d: "Original album and single artwork. 100% human-designed, never AI-generated.",
    to: "/album-cover-artwork",
  },
  {
    n: "06",
    t: "Complete Single Release Promo Content",
    d: "Cover Artwork + Music Video + Short Promo Visualizer. One cohesive visual identity for your release.",
    to: "/single-release-promo",
  },
  {
    n: "07",
    t: "AI Music Videos",
    d: "AI-assisted cinematic visuals and conceptual storytelling.",
    to: "/music-videos",
  },
] as const;

function Home() {
  const featured = homeSelectedWorks();
  return (
    <>
      <section className="relative isolate flex min-h-[88vh] items-end overflow-hidden">
        <img
          src={hero}
          alt="Sculptural chrome forms lit in a dark studio"
          width={1920}
          height={1088}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70"
        />
        <div className="bg-fade absolute inset-0 -z-10" />
        <div className="bg-side-fade absolute inset-0 -z-10" />
        <div className="festive-glow absolute inset-0 -z-10" aria-hidden="true" />
        <Snowfall />
        <div className="mx-auto w-full max-w-7xl px-5 pb-20">
          <p className="eyebrow">We turn sound into something you can see.</p>
          <h1 className="mt-6 text-6xl font-bold uppercase leading-[0.88] md:text-[9rem]">
            <span className="text-chrome">
              Your music.
              <br />
              Our visuals.
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/90">
            74 STUDIO is an independent creative studio producing video editing, cinematic music
            videos, 2D and 3D animation, visualizers and brand content for creators, artists and
            brands worldwide.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/portfolio" className="btn-chrome">
              Explore our work
            </Link>
            <Link to="/contact" className="btn-line">
              Start a project
            </Link>
          </div>
          <HeroPromo />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h2 className="mt-3 text-4xl font-bold uppercase md:text-6xl">
              Selected works{" "}
              <span className="text-gold" aria-hidden="true">
                ✦
              </span>
            </h2>
          </div>
          <Link to="/portfolio" className="btn-line">
            View all projects
          </Link>
        </div>
        <ProjectGrid projects={featured} />
      </section>

      <section className="border-y border-border bg-card">
        <FestiveLights />
        <div className="mx-auto max-w-7xl px-5 py-24">
          <p className="eyebrow">Services</p>
          <h2 className="mt-3 text-4xl font-bold uppercase md:text-6xl">What we create</h2>
          <div className="mt-8">
            <OfferStrip text="Every service below is eligible this Christmas & New Year. Book before January 10, 2027; the discount is reflected in your quotation." />
          </div>
          <div className="mt-10 divide-y divide-border border-y border-border">
            {services.map((s) => (
              <Link
                key={s.n}
                to={s.to}
                className="group grid items-baseline gap-4 px-2 py-8 transition hover:bg-steel-soft md:grid-cols-[80px_1fr_1fr_32px]"
              >
                <span className="eyebrow">{s.n}</span>
                <span className="font-display text-3xl font-semibold uppercase transition group-hover:text-steel md:text-4xl">
                  {s.t}
                </span>
                <span className="text-muted-foreground">{s.d}</span>
                <span
                  className="hidden text-2xl text-steel transition group-hover:translate-x-1 md:block"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-28 md:grid-cols-2">
        <h2 className="text-4xl font-bold uppercase leading-tight md:text-6xl">
          <span className="text-chrome">Every track has a visual story.</span>
        </h2>
        <div className="space-y-6 text-lg leading-relaxed text-foreground/85">
          <p>
            We transform music into visual experiences through animation, cinematic storytelling,
            and creative editing.
          </p>
          <p>Every project begins with the sound, the artist, and the story they want to tell.</p>
        </div>
      </section>

      <ClosingCta title="Let's create something that moves people." cta="Start your project" />
    </>
  );
}
