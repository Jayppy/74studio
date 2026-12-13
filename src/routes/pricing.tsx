import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowUpRight, Check, ChevronsUpDown } from "lucide-react";
import { PageHero, ClosingCta } from "@/components/SiteChrome";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DurationCalculator } from "@/components/DurationCalculator";
import { ProjectPlanner } from "@/components/ProjectPlanner";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { useCampaign } from "@/components/Festive";
import { seasonalEstimate } from "@/lib/campaign";
import { EDITING_FAQS } from "@/lib/editing-content";
import { convert, formatMoney, formatServiceRate, type CatalogService } from "@/lib/pricing";
import { pricingQuery } from "@/lib/pricing-query";
import { currencyName, currencySymbol, useExchangeRates } from "@/lib/use-currency";
import { pageHead, SITE_URL } from "@/lib/site";

type PricingSearch = { service?: string; currency?: string };

const PRICING_OFFER_CATALOG = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "74 Studio Value-Based Creative Pricing",
  url: `${SITE_URL}/pricing`,
  itemListElement: [
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "50",
      description: "$50 per finished minute for video editing using client-supplied footage.",
      itemOffered: {
        "@type": "Service",
        name: "Video Editing (Supplied Footage)",
        url: `${SITE_URL}/video-editing`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "80",
      description: "$80 per finished minute for AI-generated music videos.",
      itemOffered: {
        "@type": "Service",
        name: "AI-Generated Music Videos",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "250",
      description: "$250 per finished minute for 2D animated music videos.",
      itemOffered: {
        "@type": "Service",
        name: "2D Animated Music Videos",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "350",
      description: "$350 per finished minute for 3D animated music videos.",
      itemOffered: {
        "@type": "Service",
        name: "3D Animated Music Videos",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "120",
      itemOffered: {
        "@type": "Service",
        name: "Music Visualizers & Spotify Canvas",
        url: `${SITE_URL}/music-visuals`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "80",
      itemOffered: {
        "@type": "Service",
        name: "Human-Designed Album & Single Cover Art",
        url: `${SITE_URL}/release-artwork`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "450",
      itemOffered: {
        "@type": "Service",
        name: "Complete Single Release Promotion",
        url: `${SITE_URL}/single-release-promo`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "180",
      itemOffered: {
        "@type": "Service",
        name: "Short-Form Promotional Content",
        url: `${SITE_URL}/video-editing`,
      },
    },
  ],
};

const GENERAL_PRICING_FAQS: [string, string][] = [
  [
    "What does value-based pricing mean at 74 STUDIO?",
    "Instead of charging by internal production stages, hours, or individual clip counts, each service shows one clear price tied to the finished creative visual asset you receive for your music or brand release.",
  ],
  [
    "How do the per-finished-minute rates work?",
    "Per-minute video services—Video Editing ($50/min), AI Music Videos ($80/min), 2D Animated Music Videos ($250/min), and 3D Animated Music Videos ($350/min)—scale directly with the final delivered runtime of your video.",
  ],
  [
    "Why are Music Video Shoots & Full Productions quoted separately?",
    "On-location filming, creative direction, crew coordination across preferred locations, and multi-deliverable shoot campaigns vary by concept, shoot days, and deliverables. Those projects are quoted individually rather than priced at per-minute editing rates.",
  ],
  [
    "Can I preview pricing in my local currency?",
    "Yes. Switch currencies using the currency selector to inspect indicative totals in your local currency. Final invoice currency is confirmed in your personal quotation.",
  ],
  [
    "Can I request a custom scope beyond the listed services?",
    "Yes. Select Custom Project on the contact form and share your release goals, assets, and timeline.",
  ],
  [
    "How do I confirm my project and receive a final quotation?",
    "Click the CTA on any service card or calculate your runtime in the duration estimator to submit your brief. We review every project personally and confirm scope, schedule, and final investment directly.",
  ],
];

const PRODUCTION_QUOTE_CATEGORIES = [
  {
    code: "01",
    tag: "Post-Production · Published Rate",
    title: "Music Video Editing Only",
    badge: "From $50 / min",
    inquiryService: "Short-Form/Long-Form Editing",
    mode: "editing" as const,
    detail:
      "You already have shoot footage. We handle cutting, narrative pacing, colour grading, VFX polish, and master formatting.",
  },
  {
    code: "02",
    tag: "On-Location Filming",
    title: "Music Video Shoot",
    badge: "Request a Quote",
    inquiryService: "Music Video Shoot (On-Location Filming)",
    mode: "filming" as const,
    detail:
      "Performance or story-led shoots filmed in your chosen location with remote camera and production professionals coordinated by 74 STUDIO.",
  },
  {
    code: "03",
    tag: "End-to-End Flagship",
    title: "Full Music Video Production",
    badge: "Request a Quote",
    inquiryService: "Full Music Video Production (Direction + Filming + Post)",
    mode: "filming" as const,
    detail:
      "Complete journey from concept development, creative direction, and pre-production through filming, editing, colour, and final delivery.",
  },
  {
    code: "04",
    tag: "Pre-Production",
    title: "Creative Direction & Production Planning",
    badge: "Request a Quote",
    inquiryService: "Creative Direction & Production Planning",
    mode: "filming" as const,
    detail:
      "Concept development, written treatments, moodboards, storyboards, and shot planning tailored to your song and visual identity.",
  },
  {
    code: "05",
    tag: "Release Campaign Rollout",
    title: "Music Video Production + Promotional Content",
    badge: "Request a Quote",
    inquiryService: "Music Video Production + Promotional Content",
    mode: "filming" as const,
    detail:
      "Your flagship music video paired with vertical 9:16 cuts, release teasers, trailers, and behind-the-scenes edits where footage is captured.",
  },
] as const;

const RELEASE_PACKAGE_TIERS = [
  {
    tier: "Starter Visual",
    priceHint: "$80 – $120 fixed",
    summary: "Single releases building core streaming presence.",
    items: [
      "100% human-designed single cover artwork ($80)",
      "Optional Spotify Canvas or motion visualizer ($120)",
      "DSP-ready square & vertical export specs",
      "Direct brief-to-master creative oversight",
    ],
    ctaLabel: "Order artwork or visual",
    to: "/release-artwork" as const,
  },
  {
    tier: "Editorial & Animation",
    priceHint: "$50 – $350 / finished min",
    summary: "Supplied footage, AI, 2D, or 3D animated visuals.",
    items: [
      "Supplied-footage cutting & grade ($50/min)",
      "AI-assisted visuals ($80/min) or 2D ($250/min)",
      "Bespoke 3D environments & narrative cuts ($350/min)",
      "Rhythmic audio sync & release master delivery",
    ],
    ctaLabel: "Estimate by runtime",
    to: "/music-videos" as const,
  },
  {
    tier: "Complete Single Suite",
    priceHint: "$450 fixed",
    summary: "Unified cover, video, and promo drop system.",
    items: [
      "Human-designed single cover artwork",
      "Cohesive music video visual asset",
      "Short promo visualizer for launch teasers",
      "Single creative direction from cover to cut",
    ],
    ctaLabel: "Book single suite",
    to: "/single-release-promo" as const,
    featured: true,
  },
  {
    tier: "Full Production / Partner",
    priceHint: "Request a Quote",
    summary: "On-location shoots, labels & agency rosters.",
    items: [
      "Remotely coordinated filming in your city",
      "Treatments, storyboards & shot planning",
      "Main cut + 9:16 social teasers & BTS edits",
      "Multi-release label & agency scheduling",
    ],
    ctaLabel: "Request filming quote",
    to: "/contact" as const,
  },
] as const;

const PRICING_FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [...EDITING_FAQS, ...GENERAL_PRICING_FAQS].map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer,
    },
  })),
};

export const Route = createFileRoute("/pricing")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): PricingSearch => {
    const out: PricingSearch = {};
    if (typeof search["service"] === "string") out.service = search["service"].slice(0, 80);
    if (typeof search["currency"] === "string" && /^[A-Z]{3}$/.test(search["currency"]))
      out.currency = search["currency"];
    return out;
  },
  head: () =>
    pageHead(
      "Value-Based Video & Music Visual Pricing | 74 Studio",
      "Value-based pricing: $50/min video editing, $80/min AI videos, $250/min 2D animation, $350/min 3D videos, cover art & visualizers.",
      "/pricing",
      "website",
      {
        jsonLd: [PRICING_OFFER_CATALOG, PRICING_FAQ_JSON_LD],
      },
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  errorComponent: () => (
    <div className="studio-frame py-28 text-center">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold uppercase">Pricing is unavailable right now</h1>
        <p className="mt-4 text-muted-foreground">
          Please try again shortly, or{" "}
          <Link to="/contact" className="text-steel">
            contact us
          </Link>{" "}
          for a quote.
        </p>
      </div>
    </div>
  ),
  notFoundComponent: () => <p className="p-10">Not found</p>,
  component: Pricing,
});

const FX_NOTE =
  "Prices displayed in your selected currency are indicative conversions based on current exchange rates. Final invoicing reflects the rate confirmed in your quotation.";

function Pricing() {
  const { data } = useSuspenseQuery(pricingQuery);
  const search = Route.useSearch();
  const fx = useExchangeRates();
  const campaign = useCampaign();
  const [currency, setCurrency] = useState(search.currency ?? "USD");

  const activeCatalog = useMemo(
    () => (data.catalog ?? []).filter((service) => service.active),
    [data.catalog],
  );
  const perMinuteServices = useMemo(
    () =>
      activeCatalog.filter(
        (service) => service.pricingModel === "per_minute" && service.price != null,
      ),
    [activeCatalog],
  );
  const [selectedCalcKey, setSelectedCalcKey] = useState<string>(() => {
    if (search.service && perMinuteServices.some((s) => s.key === search.service)) {
      return search.service;
    }
    return perMinuteServices[0]?.key ?? "video_editing";
  });

  const rate = currency === "USD" ? 1 : fx.rates[currency];
  const activeCurrency = rate == null ? "USD" : currency;
  const money = (usd: number) => formatMoney(convert(usd, rate), activeCurrency);

  const settings = data.settings;
  const faqs: [string, string][] = [
    ...GENERAL_PRICING_FAQS,
    ...EDITING_FAQS.map(([q, a]): [string, string] => [q, a]),
    [
      "Are revisions included?",
      settings["revision_policy"] ||
        "Revision rounds are agreed per project and stated clearly in your quotation.",
    ],
    ["Are displayed currency conversions final invoice amounts?", FX_NOTE],
  ];
  if (settings["turnaround_policy"])
    faqs.push(["How long does a project take?", settings["turnaround_policy"]]);
  if (settings["payment_terms"])
    faqs.push(["What are the payment terms?", settings["payment_terms"]]);

  const jumpToCalculator = (serviceKey: string) => {
    setSelectedCalcKey(serviceKey);
    document.getElementById("duration-calculator")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <PageHero
        eyebrow="Value-Based Pricing"
        title={
          <>
            One clear price.
            <br />
            Built for your release.
          </>
        }
      >
        <p>
          You are never buying hours on a timeline or checking off internal production stages. Every
          rate reflects the finished visual asset you receive—built to present your music and brand
          with unmistakable clarity.
        </p>
        <p className="mt-4 text-base text-muted-foreground">
          Supplied-footage editing starts at $50 per finished minute. Music video production scales
          transparently by final runtime, while fixed release assets carry one straightforward rate.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm">
          <a href="#production-quotes" className="link-steel font-display uppercase tracking-wider">
            Production Quotes →
          </a>
          <a href="#service-pricing" className="link-steel font-display uppercase tracking-wider">
            Service Rates →
          </a>
          <a
            href="#package-comparison"
            className="link-steel font-display uppercase tracking-wider"
          >
            Compare Paths →
          </a>
          <a
            href="#duration-calculator"
            className="link-steel font-display uppercase tracking-wider"
          >
            Duration Calculator →
          </a>
          <a href="#project-planner" className="link-steel font-display uppercase tracking-wider">
            AI Project Planner →
          </a>
        </div>
      </PageHero>

      <section
        id="production-quotes"
        className="w-full scroll-mt-24 border-t border-border bg-card"
      >
        <div className="studio-frame py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Music Video Filming &amp; Full Production</p>
              <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
                <span className="text-chrome">Custom Production Quotations</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Filming, creative direction, and multi-deliverable shoots are scoped around your
              concept, preferred filming location, and rollout deliverables—never forced into flat
              editing rates.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRODUCTION_QUOTE_CATEGORIES.map((item) => (
              <article
                key={item.code}
                className="flex flex-col rounded-lg border border-border bg-background p-6 shadow-card transition hover:border-steel/60"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                    {item.code} · {item.tag}
                  </span>
                  <span className="rounded-sm border border-steel/40 bg-steel-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold uppercase text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
                <Link
                  to="/contact"
                  search={{
                    service: item.inquiryService,
                    mode: item.mode,
                    display: item.badge,
                    items: item.title,
                  }}
                  className="btn-line mt-6 w-full justify-center"
                >
                  {item.badge === "Request a Quote" ? "Request a Quote" : "Brief This Service"}{" "}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="service-pricing" className="studio-frame scroll-mt-24 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">All Active Services · {activeCurrency} Display</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Creative Services & Rates</span>
            </h2>
          </div>
          <CurrencyPicker value={currency} onChange={setCurrency} codes={Object.keys(fx.rates)} />
        </div>

        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">
          {fx.error
            ? "Live exchange rates are unavailable right now, so prices are displayed in US Dollars."
            : fx.updated
              ? `Exchange rates last updated ${fx.updated}. ${FX_NOTE}`
              : FX_NOTE}
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activeCatalog.map((service) => (
            <ServicePriceCard
              key={service.key}
              service={service}
              money={money}
              currency={activeCurrency}
              now={campaign.now}
              onEstimateDuration={() => jumpToCalculator(service.key)}
            />
          ))}
        </div>
      </section>

      <section
        id="package-comparison"
        className="w-full scroll-mt-24 border-t border-border bg-card/70"
      >
        <div className="studio-frame py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">At-a-Glance Comparison</p>
              <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
                <span className="text-chrome">Choose your release path</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Compare standalone visual assets, per-minute animation or editing, unified single
              bundles, and custom filming productions.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {RELEASE_PACKAGE_TIERS.map((pkg) => (
              <article
                key={pkg.tier}
                className={`flex flex-col rounded-lg border bg-background p-6 shadow-card ${
                  "featured" in pkg && pkg.featured ? "border-steel/60" : "border-border"
                }`}
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                  {pkg.tier}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-foreground">
                  {pkg.priceHint}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{pkg.summary}</p>
                <ul className="mt-5 flex-1 space-y-2 border-t border-border/80 pt-4 text-sm text-foreground/85">
                  {pkg.items.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-steel" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={pkg.to}
                  className={`mt-6 w-full justify-center ${
                    "featured" in pkg && pkg.featured ? "btn-chrome" : "btn-line"
                  }`}
                >
                  {pkg.ctaLabel}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <DurationCalculator
        catalog={activeCatalog}
        money={money}
        currency={activeCurrency}
        now={campaign.now}
        selectedKey={selectedCalcKey}
        onSelectKey={setSelectedCalcKey}
        currencyControl={
          <CurrencyPicker value={currency} onChange={setCurrency} codes={Object.keys(fx.rates)} />
        }
      />

      <div id="project-planner" className="scroll-mt-24">
        <ProjectPlanner />
      </div>

      <section className="w-full border-t border-border">
        <div className="studio-frame grid gap-10 py-20 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Questions & Details</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Frequently asked</span>
            </h2>
          </div>
          <Accordion type="single" collapsible className="min-w-0">
            {faqs.map(([q, a]) => (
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

      <ClosingCta title="Ready to bring your release to life?" cta="Start a project" />
    </>
  );
}

function ServicePriceCard({
  service,
  money,
  currency,
  now,
  onEstimateDuration,
}: {
  service: CatalogService;
  money: (usd: number) => string;
  currency: string;
  now: number | null;
  onEstimateDuration: () => void;
}) {
  const rate = formatServiceRate(service, money);
  const offer =
    service.price != null && service.pricingModel !== "custom"
      ? seasonalEstimate(service.price, now)
      : null;

  const modelEyebrow =
    service.pricingModel === "per_minute"
      ? "Per Finished Minute"
      : service.pricingModel === "fixed"
        ? "Single Fixed Investment"
        : "Custom Quotation";

  return (
    <article
      className="flex flex-col rounded-lg border border-border bg-card p-6 shadow-card transition hover:border-steel/60"
      data-testid={`service-card-${service.key}`}
    >
      <p className="eyebrow text-steel">{modelEyebrow}</p>
      <h3 className="mt-3 font-display text-2xl font-bold uppercase leading-tight text-foreground">
        {service.name}
      </h3>

      <div className="mt-5 border-y border-border/80 py-4">
        <p className="font-display text-3xl font-bold tabular-nums text-foreground">
          {rate.amount}
        </p>
        {rate.unitLabel && (
          <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
            {rate.unitLabel}
          </p>
        )}
        {offer && offer.percent > 0 && service.price != null && (
          <p className="mt-2 text-xs font-semibold text-steel">
            {money(offer.total)} with {offer.percent}% seasonal offer
          </p>
        )}
      </div>

      <p className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>

      <div className="mt-6 flex flex-col gap-2.5 pt-2">
        {service.pricingModel === "per_minute" && service.price != null ? (
          <>
            <button
              type="button"
              onClick={onEstimateDuration}
              className="btn-chrome w-full justify-center"
            >
              {service.ctaLabel || "Get Started"} <ArrowUpRight className="h-4 w-4" />
            </button>
            <Link
              to="/contact"
              search={{
                service: service.inquiry_service,
                service_key: service.key,
                currency,
                estimate: service.price,
                display: `${rate.amount} ${rate.unitLabel ?? ""}`.trim(),
                items: `${service.name} (${rate.amount} ${rate.unitLabel ?? ""})`,
              }}
              className="link-steel text-center text-xs font-display uppercase tracking-wider"
            >
              Request quote directly →
            </Link>
          </>
        ) : (
          <Link
            to="/contact"
            search={{
              service: service.inquiry_service,
              service_key: service.key,
              currency,
              ...(service.price != null
                ? {
                    estimate: service.price,
                    display: rate.amount,
                    items: `${service.name} (${rate.amount} ${rate.unitLabel ?? ""})`,
                  }
                : {
                    display: "Custom quote",
                    items: service.name,
                  }),
            }}
            className="btn-chrome w-full justify-center"
          >
            {service.ctaLabel || "Order This Service"} <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </article>
  );
}

function CurrencyPicker({
  value,
  onChange,
  codes,
}: {
  value: string;
  onChange: (c: string) => void;
  codes: string[];
}) {
  const [open, setOpen] = useState(false);
  const list = useMemo(
    () => [...codes].sort().map((c) => ({ c, n: currencyName(c), symbol: currencySymbol(c) })),
    [codes],
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label="Display currency"
          className="flex min-w-[220px] items-center justify-between gap-2 rounded-md border border-input bg-card px-4 py-2.5 text-sm hover:border-steel"
        >
          <span className="truncate">
            <span className="font-semibold">{value}</span> · {currencySymbol(value)} ·{" "}
            {currencyName(value)}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="end">
        <Command>
          <CommandInput placeholder="Search currency…" />
          <CommandList>
            <CommandEmpty>No currency found.</CommandEmpty>
            {list.map(({ c, n, symbol }) => (
              <CommandItem
                key={c}
                value={`${c} ${symbol} ${n}`}
                onSelect={() => {
                  onChange(c);
                  setOpen(false);
                }}
              >
                <Check className={`mr-2 h-4 w-4 ${c === value ? "opacity-100" : "opacity-0"}`} />
                <span className="font-semibold">
                  {c} {symbol}
                </span>
                <span className="ml-2 truncate text-muted-foreground">{n}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
