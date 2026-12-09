import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { pageHead, SITE_URL } from "@/lib/site";
import nothingLastForeverThumb from "@/assets/nothing-last-forever-thumb.jpg";

export const Route = createFileRoute("/single-release-promo")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "Single Release Promo Content Package | 74 Studio",
      "Complete single release visual package ($450): human-designed cover artwork, music video production and short promo visualizers under one roof.",
      "/single-release-promo",
      "website",
      {
        image: nothingLastForeverThumb,
        imageAlt: "74 Studio — Complete Single Release Promo Content",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Complete Single Release Promo Content",
          serviceType: "Music Release Visual Package",
          url: `${SITE_URL}/single-release-promo`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Unified single-release visual package combining human-designed cover artwork, music video production and short promo visualizers.",
        },
      },
    ),
  component: SingleReleasePromo,
});

const deliverables = [
  {
    n: "01",
    title: "Single Cover Artwork",
    description:
      "Custom-designed, professionally crafted cover art for your music release. Human-designed artwork, never AI-generated imagery.",
  },
  {
    n: "02",
    title: "Music Video",
    description:
      "A cohesive music video asset that translates your song's story and artistic direction into a finished release centerpiece.",
  },
  {
    n: "03",
    title: "Short Promo Visualizer",
    description:
      "A visual branding asset built for Spotify, streaming canvases, and release campaign teasers.",
  },
];

function SingleReleasePromo() {
  const { data } = useSuspenseQuery(pricingQuery);
  const service = data.catalog.find((s) => s.key === "single_release");
  const showPrice = service && service.active && service.price != null;
  const formatted = showPrice
    ? formatServiceRate(service, (usd) => formatMoney(usd, "USD"))
    : { amount: "$450", unitLabel: "complete release suite" };

  return (
    <>
      <PageHero
        eyebrow="Complete Single Release Promo Content"
        title={
          <>
            One release.
            <br />A complete visual story.
          </>
        }
      >
        A cohesive visual release suite giving independent artists cover art, music video visuals,
        and promo assets under a single creative direction—priced transparently rather than pieced
        together across separate vendors.
      </PageHero>
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Three deliverables · One creative direction</p>
              <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">
                Your release essentials.
              </h2>
            </div>
            {showPrice && (
              <div className="text-left sm:text-right">
                <p className="font-display text-3xl font-bold tabular-nums text-steel">
                  {formatted.amount}
                </p>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {formatted.unitLabel}
                </p>
              </div>
            )}
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {deliverables.map((item) => (
              <div key={item.n} className="border-t border-chrome/40 pt-6">
                <p className="font-display text-5xl text-chrome">{item.n}</p>
                <h3 className="mt-4 text-2xl font-semibold uppercase">{item.title}</h3>
                <p className="mt-3 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/contact"
              search={{
                service:
                  service?.inquiry_service ??
                  "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)",
                service_key: "single_release",
                ...(showPrice && service?.price != null
                  ? { estimate: service.price, display: formatted.amount }
                  : {}),
              }}
              className="btn-chrome"
            >
              {service?.ctaLabel ?? "Get Started"}
            </Link>
            <Link to="/pricing" className="btn-line">
              View all studio pricing
            </Link>
          </div>
        </div>
      </section>
      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-2">
          <h2 className="text-4xl font-bold uppercase md:text-5xl">
            Made to feel like one release.
          </h2>
          <div>
            <p className="text-lg text-muted-foreground">
              From the cover to the music video and social teasers, a shared creative direction
              keeps your music promotion visuals connected—giving independent artists a unified
              visual identity for their release.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/album-cover-artwork" className="btn-line">
                Explore cover artwork
              </Link>
              <Link to="/music-videos" className="btn-line">
                Explore music videos
              </Link>
            </div>
          </div>
        </div>
      </section>
      <ClosingCta title="Bring your next single together." cta="Discuss your release" />
    </>
  );
}
