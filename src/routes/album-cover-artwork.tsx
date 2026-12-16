import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { formatMoney, formatServiceRate } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { pageHead, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/album-cover-artwork")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  head: () =>
    pageHead(
      "Non-AI Album Cover Design & Art | 74 Studio",
      "Original, 100% human-designed album cover art and custom single artwork ($80 per cover) crafted without AI imagery for independent musicians.",
      "/album-cover-artwork",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Human-Designed Album Cover Artwork",
          serviceType: "Album & Single Cover Design",
          url: `${SITE_URL}/album-cover-artwork`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: { "@type": "Place", name: "Worldwide" },
          description:
            "Original, human-designed album and single cover artwork crafted without AI-generated imagery for independent artists.",
        },
      },
    ),
  component: AlbumCoverArtwork,
});

const points = [
  "100% human-designed artwork",
  "No AI-generated cover art",
  "Custom creative direction tailored to each artist and release",
  "Visual branding asset ready for music streaming platforms",
  "Includes two consolidated revision rounds within scope",
  "Original visual concepts that establish a distinctive artist identity",
];

function AlbumCoverArtwork() {
  const { data } = useSuspenseQuery(pricingQuery);
  const service = data.catalog.find((s) => s.key === "album_cover");
  const showPrice = service && service.active && service.price != null;
  const formatted = showPrice
    ? formatServiceRate(service, (usd) => formatMoney(usd, "USD"))
    : { amount: "$80", unitLabel: "per cover" };

  return (
    <>
      <PageHero
        eyebrow="Album Cover Artwork"
        title={
          <>
            Your sound.
            <br />
            An original identity.
          </>
        }
      >
        We create original, human-designed album and single cover artwork that captures the
        identity, sound, and creative direction of your music. Every cover is crafted by hand—never
        AI imagery—giving your release an enduring visual signature.
      </PageHero>
      <section className="w-full border-t border-border">
        <div className="studio-frame grid gap-12 py-20 md:grid-cols-2">
          <div>
            <p className="eyebrow">Human-designed · Non-AI</p>
            <h2 className="mt-3 text-4xl font-bold uppercase md:text-5xl">
              Artwork that belongs to your music.
            </h2>
            {showPrice && (
              <p className="mt-4 font-display text-3xl font-bold tabular-nums text-steel">
                {formatted.amount}{" "}
                <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  {formatted.unitLabel}
                </span>
              </p>
            )}
            <p className="mt-5 text-lg text-muted-foreground">
              {service?.summary ??
                "For independent artists looking for an album cover designer who starts with their sound, their story, and their creative direction."}
            </p>
            <Link
              to="/contact"
              search={{
                service:
                  service?.inquiry_service ?? "Album Cover Artwork (Non-AI / Human-Designed)",
                service_key: "album_cover",
                ...(showPrice && service?.price != null
                  ? { estimate: service.price, display: formatted.amount }
                  : {}),
              }}
              className="btn-chrome mt-8"
            >
              {service?.ctaLabel ?? "Order This Service"}
            </Link>
          </div>
          <ul className="space-y-4 text-lg">
            {points.map((point) => (
              <li key={point} className="border-b border-border pb-4">
                — {point}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <p className="eyebrow">Beyond the cover</p>
          <h2 className="mt-3 text-3xl font-bold uppercase md:text-4xl">
            A cohesive single release.
          </h2>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Pair your $80 human-designed cover artwork with an artwork-driven full-track visualizer,
            a vertical loop, and four promo cutdowns in our $450 Complete Single Release Suite
            (non-filming scope).
          </p>
          <Link to="/single-release-promo" className="btn-line mt-8">
            Explore the release package
          </Link>
        </div>
      </section>
      <ClosingCta title="Give your next release its own identity." cta="Request an artwork quote" />
    </>
  );
}
