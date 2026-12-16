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
      "Complete single release visual package ($450): human-designed cover art, artwork-driven visualizer, vertical loop & 4 promo cutdowns—non-filming scope.",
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
            "Unified non-filming single-release visual package ($450) combining creative direction, 100% human-designed cover art ($80 standalone), a full-track artwork-driven visualizer, a vertical loop, and 4 promo cutdowns.",
        },
      },
    ),
  component: SingleReleasePromo,
});

const deliverables = [
  {
    n: "01",
    title: "Human-Designed Cover Art",
    description:
      "One original, 100% human-designed single cover ($80 standalone rate) with custom typography and streaming/press masters—never AI-generated.",
  },
  {
    n: "02",
    title: "Artwork-Driven Visualizer",
    description:
      "One full-track artwork-driven audio visualizer built from your release visual identity, delivered ready for YouTube and official audio uploads.",
  },
  {
    n: "03",
    title: "Vertical Loop & 4 Promo Cutdowns",
    description:
      "One seamless 9:16 vertical release loop (Spotify Canvas / Stories) plus four short promo cutdowns tailored for TikTok, Reels, and YouTube Shorts.",
  },
];

const SUITE_INCLUDED = [
  "Creative direction & unified release treatment",
  "1 original, 100% human-designed single cover ($80 standalone value)",
  "1 artwork-driven full-track music visualizer (16:9 YouTube master)",
  "1 seamless vertical 9:16 release loop (Spotify Canvas / Stories)",
  "4 short-form promo cutdowns for TikTok, Instagram Reels & Shorts",
  "Cohesive colour & typography styling across every deliverable",
  "Two consolidated revision rounds within agreed scope (plus free fixes for studio technical errors)",
] as const;

const SUITE_EXCLUDED = [
  "On-location filming shoots & remote camera crew coordination",
  "Full live-action narrative music videos",
  "Bespoke frame-by-frame 2D animation or custom 3D music video worlds",
  "Paid ad media buying or third-party distribution fees",
] as const;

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
        eyebrow="Complete Single Release Visual Campaign"
        title={
          <>
            One release.
            <br />A complete visual story.
          </>
        }
      >
        A cohesive, non-filming release suite giving independent artists human-designed cover
        artwork, an artwork-driven full-track visualizer, a vertical release loop, and four promo
        cutdowns under a single creative direction—priced transparently at {formatted.amount}.
      </PageHero>
      <section className="w-full border-t border-border">
        <div className="studio-frame py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Core suite · One creative direction</p>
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

          <div
            className="mt-14 grid gap-6 rounded-lg border border-border bg-card p-7 shadow-card md:grid-cols-2 sm:p-8"
            data-testid="single-suite-scope-boundaries"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                What&apos;s Included ({formatted.amount})
              </p>
              <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                Included Deliverables
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-foreground/85">
                {SUITE_INCLUDED.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            </div>
            <div className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                Clear Scope Boundaries
              </p>
              <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                Important Exclusions
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                To keep pricing honest and turnaround predictable at {formatted.amount}, this suite
                focuses purely on artwork and artwork-driven motion/promo assets. It does{" "}
                <strong className="text-foreground">not</strong> include:
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {SUITE_EXCLUDED.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                Need an on-location shoot or custom 2D/3D animation? Request a tailored production
                quote and we&apos;ll bundle it seamlessly.
              </p>
            </div>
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
      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame grid gap-12 py-20 md:grid-cols-2">
          <h2 className="text-4xl font-bold uppercase md:text-5xl">
            Made to feel like one release.
          </h2>
          <div>
            <p className="text-lg text-muted-foreground">
              From your human-designed single cover to your YouTube visualizer, Canvas loop, and
              four vertical promo cutdowns, shared direction keeps every release touchpoint unified.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/album-cover-artwork" className="btn-line">
                Explore cover artwork ($80)
              </Link>
              <Link to="/music-videos" className="btn-line">
                Explore live shoots &amp; animation
              </Link>
            </div>
          </div>
        </div>
      </section>
      <ClosingCta title="Bring your next single together." cta="Discuss your release" />
    </>
  );
}
