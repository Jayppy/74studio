import { createFileRoute, Link } from "@tanstack/react-router";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { byCategory } from "@/lib/portfolio";
import { pageHead, SITE_URL } from "@/lib/site";
import mixtrapThumb from "@/assets/mixtrap-thumb.jpg";

export const Route = createFileRoute("/ugc-ads")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "UGC, Product & Real Estate Video Ads | 74 Studio",
      "Direct-response UGC ads, product demos, SaaS walkthroughs and real estate promo videos edited for Meta, TikTok and YouTube campaigns worldwide.",
      "/ugc-ads",
      "website",
      {
        image: mixtrapThumb,
        imageAlt: "74 Studio — UGC & Commercial Product Video Ads",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "UGC & Product Video Ads",
          serviceType: "Commercial & Direct-Response Video Editing",
          url: `${SITE_URL}/ugc-ads`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Direct-response UGC ads, product demos, app and SaaS walkthroughs, and real estate promo videos shaped for Meta, TikTok and YouTube.",
        },
      },
    ),
  component: Ugc,
});

const kinds = [
  { t: "UGC Ads", d: "Creator-style ads that feel native to the feed and drive action." },
  {
    t: "Product Ads",
    d: "Product showcases, demos and launch spots for e-commerce and DTC brands.",
  },
  { t: "Real Estate Ads", d: "Property walkthroughs and listing promos edited for social reach." },
];

const MORE_SERVICES = [
  { title: "Full Portfolio Showcase", to: "/portfolio" as const },
  { title: "Video Editing & Content Production", to: "/video-editing" as const },
  { title: "3D, 2D & AI Music Videos", to: "/music-videos" as const },
  { title: "Human-Designed Album Cover Artwork", to: "/album-cover-artwork" as const },
  { title: "Single Release Promo Package", to: "/single-release-promo" as const },
  { title: "Estimate & Studio Pricing", to: "/pricing" as const },
];

function Ugc() {
  return (
    <>
      <PageHero
        eyebrow="UGC & product ads"
        title={
          <>
            Ads that
            <br />
            stop the scroll.
          </>
        }
      >
        Direct-response video for brands: UGC, product demos, app and SaaS walkthroughs, and real
        estate promos, shaped for each platform.
      </PageHero>
      <section className="w-full border-t border-border">
        <div className="studio-frame">
          <div className="grid gap-px border-x border-border bg-border md:grid-cols-3">
            {kinds.map((k) => (
              <div key={k.t} className="bg-background p-8">
                <h2 className="text-2xl font-semibold uppercase">{k.t}</h2>
                <p className="mt-3 text-muted-foreground">{k.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="studio-frame py-24">
        <h2 className="mb-12 text-4xl font-bold uppercase md:text-5xl">Ad work</h2>
        <ProjectGrid projects={byCategory("UGC")} />
      </section>
      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Explore more</p>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {MORE_SERVICES.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex justify-between border-b border-border py-4 font-display uppercase hover:text-steel"
                >
                  {item.title} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ClosingCta title="Need ads that convert?" cta="Request an ad quote" />
    </>
  );
}
