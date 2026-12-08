import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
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
import { getPricing } from "@/lib/pricing.functions";
import {
  bundleTotal,
  choiceOptions,
  convert,
  defaultSelection,
  estimate,
  formatMoney,
  selectionFromParam,
  type PriceItem,
  type PriceService,
  type Selection,
} from "@/lib/pricing";
import { currencyName, currencySymbol, useExchangeRates } from "@/lib/use-currency";
import { pageHead, SITE_URL } from "@/lib/site";
import { EditingPricing } from "@/components/EditingPricing";
import { EDITING_FAQS } from "@/lib/editing-content";
import { ProjectPlanner } from "@/components/ProjectPlanner";
import { useCampaign } from "@/components/Festive";
import { seasonalEstimate } from "@/lib/campaign";
import { sortPricingServices } from "@/lib/pricing-defaults";

const pricingQuery = queryOptions({ queryKey: ["pricing"], queryFn: () => getPricing() });
type PricingSearch = { service?: string; currency?: string; selection?: string };

const PRICING_OFFER_CATALOG = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "74 Studio Production & Video Editing Rates",
  url: `${SITE_URL}/pricing`,
  itemListElement: [
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "35",
      itemOffered: {
        "@type": "Service",
        name: "Short-Form Social Media Editing",
        url: `${SITE_URL}/video-editing`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "110",
      itemOffered: {
        "@type": "Service",
        name: "YouTube & Long-Form Video Editing",
        url: `${SITE_URL}/video-editing`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "135",
      itemOffered: {
        "@type": "Service",
        name: "Monthly Creator Editing Retainer",
        url: `${SITE_URL}/video-editing`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "450",
      itemOffered: {
        "@type": "Service",
        name: "2D Animated Music Videos",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "600",
      itemOffered: {
        "@type": "Service",
        name: "3D Music Videos",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "120",
      itemOffered: {
        "@type": "Service",
        name: "Music Visualizers",
        url: `${SITE_URL}/music-videos`,
      },
    },
    {
      "@type": "Offer",
      priceCurrency: "USD",
      price: "75",
      itemOffered: {
        "@type": "Service",
        name: "Human-Designed Album Cover Art",
        url: `${SITE_URL}/album-cover-artwork`,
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
  ],
};

const PRICING_FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: EDITING_FAQS.map(([question, answer]) => ({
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
    if (typeof search["selection"] === "string") out.selection = search["selection"].slice(0, 8000);
    return out;
  },
  head: () =>
    pageHead(
      "Video Editing & Production Pricing | 74 Studio",
      "Transparent rates for video editing, 2D and 3D music videos, visualizers, album cover art and promo content. Build a live estimate in your currency.",
      "/pricing",
      "website",
      {
        jsonLd: [PRICING_OFFER_CATALOG, PRICING_FAQ_JSON_LD],
      },
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(pricingQuery),
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-5 py-28 text-center">
      <h1 className="text-3xl font-bold uppercase">Pricing is unavailable right now</h1>
      <p className="mt-4 text-muted-foreground">
        Please try again shortly, or{" "}
        <Link to="/contact" className="text-steel">
          contact us
        </Link>{" "}
        for a quote.
      </p>
    </div>
  ),
  notFoundComponent: () => <p className="p-10">Not found</p>,
  component: Pricing,
});

const FX_NOTE =
  "Prices displayed in your selected currency are estimates based on current exchange rates. Final invoicing may reflect the applicable rate at the time of confirmation.";

function Pricing() {
  const { data } = useSuspenseQuery(pricingQuery);
  const search = Route.useSearch();
  const fx = useExchangeRates();
  const campaign = useCampaign();
  const [currency, setCurrency] = useState(search.currency ?? "USD");
  const ordered = sortPricingServices(data.services);
  const services = ordered.filter((s) => !s.bundle_includes?.length);
  const bundle = ordered.find((s) => s.bundle_includes?.length);
  const [active, setActive] = useState(
    services.some((s) => s.key === search.service)
      ? (search.service ?? "")
      : (services[0]?.key ?? ""),
  );
  const [sels, setSels] = useState<Record<string, Selection>>(() =>
    Object.fromEntries(
      data.services.map((s) => [
        s.key,
        s.key === search.service ? selectionFromParam(s, search.selection) : defaultSelection(s),
      ]),
    ),
  );
  const rate = currency === "USD" ? 1 : fx.rates[currency];
  const money = (usd: number) => formatMoney(convert(usd, rate), rate == null ? "USD" : currency);
  const service = services.find((s) => s.key === active);

  const settings = data.settings;
  const faqs: [string, string][] = [
    ...EDITING_FAQS.map(([q, a]): [string, string] => [q, a]),
    [
      "How does 74 STUDIO calculate project prices?",
      "Each service is built from production stages. Every stage has its own rate, and runtime, scene and character counts, complexity and add-ons adjust the total. The calculator adds these up for you.",
    ],
    [
      "Can I pay in my local currency?",
      "You can view estimates in your local currency here. The currency you are invoiced in is confirmed with your quotation.",
    ],
    [
      "Can I request only certain production stages?",
      "Yes. Untick the stages you don't need and the estimate updates. We'll confirm whether the remaining stages work on their own.",
    ],
    [
      "What happens if I already have a storyboard or character designs?",
      "Remove those stages from your estimate and mention what you have in your inquiry. We review your materials before quoting.",
    ],
    [
      "Can I request a custom project?",
      "Yes. Choose Custom Project on the contact form and describe what you have in mind.",
    ],
    [
      "Are revisions included?",
      settings["revision_policy"] ||
        "Revision rounds are agreed per project and stated in your quotation.",
    ],
    [
      "How does project runtime affect the price?",
      "Longer runtimes need more production, so runtime is priced per unit beyond what's included in the base stages.",
    ],
    [
      "How do I receive a final quotation?",
      "Send your estimate through the contact form. We review the scope personally and reply with a confirmed quotation.",
    ],
    ["Are the displayed currency conversions final invoice amounts?", FX_NOTE],
  ];
  if (settings["turnaround_policy"])
    faqs.push(["How long does a project take?", settings["turnaround_policy"]]);
  if (settings["payment_terms"])
    faqs.push(["What are the payment terms?", settings["payment_terms"]]);

  return (
    <>
      <PageHero
        eyebrow="Our pricing"
        title={
          <>
            Transparent rates.
            <br />
            Premium work.
          </>
        }
      >
        <p>
          Every visual project has its own creative requirements. Explore our production stages,
          understand what goes into each service, and build a project investment that matches your
          vision.
        </p>
        <p className="mt-4 text-base text-muted-foreground">
          Your final investment depends on project scope, production complexity, runtime, assets and
          deliverables. Estimates here are a starting point, confirmed in your personal quotation.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm">
          <a href="#editing-pricing" className="link-steel font-display uppercase tracking-wider">
            Video Editing Packages →
          </a>
          <a href="#stage-calculators" className="link-steel font-display uppercase tracking-wider">
            Custom Stage Calculators →
          </a>
          <a href="#project-planner" className="link-steel font-display uppercase tracking-wider">
            AI Project Planner →
          </a>
        </div>
      </PageHero>

      <EditingPricing
        money={money}
        currency={rate == null ? "USD" : currency}
        now={campaign.now}
        currencyControl={
          <CurrencyPicker value={currency} onChange={setCurrency} codes={Object.keys(fx.rates)} />
        }
      />

      <section
        id="stage-calculators"
        className="scroll-mt-24 border-t border-border bg-background pt-16"
      >
        <div className="mx-auto max-w-7xl px-5 pb-8">
          <p className="eyebrow">Build by production stage</p>
          <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
            <span className="text-chrome">Custom Stage Calculators</span>
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Customize individual stages, runtimes and deliverables for music videos, visualizers,
            cover art and tailored editing briefs.
          </p>
        </div>

        <div className="sticky top-[var(--header-h,0px)] z-30 border-y border-border bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div
              className="flex gap-2 overflow-x-auto pb-1 md:pb-0"
              role="tablist"
              aria-label="Services"
            >
              {services.map((s) => (
                <button
                  key={s.key}
                  role="tab"
                  aria-selected={s.key === active}
                  onClick={() => setActive(s.key)}
                  className="shrink-0 rounded-sm border border-border px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider text-foreground/80 transition hover:border-steel aria-selected:border-steel aria-selected:bg-steel-soft aria-selected:text-foreground"
                >
                  {s.name}
                </button>
              ))}
            </div>
            <CurrencyPicker value={currency} onChange={setCurrency} codes={Object.keys(fx.rates)} />
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-5 py-14">
          <p className="text-sm text-muted-foreground">
            {fx.error
              ? "Live exchange rates are unavailable right now, so prices are shown in US Dollars."
              : fx.updated
                ? `Exchange rates last updated ${fx.updated}. ${FX_NOTE}`
                : FX_NOTE}
          </p>
          {service && (
            <ServiceCalc
              key={service.key}
              service={service}
              sel={sels[service.key] ?? {}}
              money={money}
              currency={currency}
              now={campaign.now}
              setSel={(s) => setSels((all) => ({ ...all, [service.key]: s }))}
            />
          )}
        </div>
      </section>

      {bundle && (
        <BundleSection
          bundle={bundle}
          all={ordered}
          sels={sels}
          money={money}
          currency={currency}
          now={campaign.now}
        />
      )}

      <div id="project-planner" className="scroll-mt-24">
        <ProjectPlanner />
      </div>

      <section className="border-t border-border">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="text-3xl font-bold uppercase md:text-5xl">
            <span className="text-chrome">Frequently asked</span>
          </h2>
          <Accordion type="single" collapsible className="mt-8">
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
      <ClosingCta title="Ready to build your project?" cta="Start a project" />
    </>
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

function Price({ v, money }: { v: number | null; money: (n: number) => string }) {
  return v == null ? (
    <span className="text-sm text-muted-foreground">Quoted on request</span>
  ) : (
    <span className="font-semibold text-foreground">{money(v)}</span>
  );
}

function summarise(service: PriceService, sel: Selection) {
  return service.items
    .filter((i) => {
      const v = sel[i.id];
      return i.kind === "choice" || (i.kind === "quantity" ? typeof v === "number" && v > 0 : !!v);
    })
    .map((i) => {
      const v = sel[i.id];
      if (i.kind === "quantity") return `${i.name}: ${v}`;
      if (i.kind === "choice")
        return `${i.name}: ${choiceOptions(i)[typeof v === "number" ? v : 0]?.label ?? ""}`;
      return i.name;
    })
    .join("; ");
}

function ServiceCalc({
  service,
  sel,
  setSel,
  money,
  currency,
  now,
}: {
  service: PriceService;
  sel: Selection;
  setSel: (s: Selection) => void;
  money: (n: number) => string;
  currency: string;
  now: number | null;
}) {
  const set = (id: string, v: boolean | number) => setSel({ ...sel, [id]: v });
  const est = estimate(service, sel);
  const offer = seasonalEstimate(est.total, now);
  const by = (k: PriceItem["kind"]) => service.items.filter((i) => i.kind === k);
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <h2 className="text-3xl font-bold uppercase md:text-5xl">
          <span className="text-chrome">{service.name}</span>
        </h2>
        <p className="mt-3 max-w-2xl text-foreground/85">{service.summary}</p>
        {service.minimum_charge != null && (
          <p className="mt-4 text-sm text-steel">
            Minimum project charge: {money(service.minimum_charge)}
            {offer.percent > 0
              ? ` · ${money(seasonalEstimate(service.minimum_charge, now).total)} with the seasonal offer`
              : ""}
          </p>
        )}

        <h3 className="eyebrow mt-10">Production workflow</h3>
        <p className="mt-2 text-xs text-muted-foreground">
          Original rates below. Any seasonal saving is applied once to your estimated investment.
        </p>
        <ol className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
          {by("stage").map((i, n) => (
            <li key={i.id}>
              <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 p-4 hover:bg-steel-soft">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--steel)]"
                  checked={!!sel[i.id]}
                  onChange={(e) => set(i.id, e.target.checked)}
                />
                <span className="min-w-0">
                  <span className="font-display font-semibold">
                    <span className="mr-2 text-muted-foreground">
                      {String(n + 1).padStart(2, "0")}
                    </span>
                    {i.name}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{i.description}</span>
                </span>
                <Price v={i.rate} money={money} />
              </label>
            </li>
          ))}
        </ol>

        {by("quantity").length > 0 && (
          <>
            <h3 className="eyebrow mt-10">Runtime and scope</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {by("quantity").map((i) => (
                <label key={i.id} className="block rounded-lg border border-border bg-card p-4">
                  <span className="font-display text-sm font-semibold uppercase">{i.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {i.rate == null
                      ? "Rate quoted on request"
                      : `${money(i.rate)} per ${i.unit ?? "unit"}`}
                    {i.included_units ? ` · ${i.included_units} included` : ""}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={i.max_units}
                    value={Number(sel[i.id] ?? 0)}
                    onChange={(e) =>
                      set(i.id, Math.min(i.max_units, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 focus:border-steel"
                  />
                </label>
              ))}
            </div>
          </>
        )}

        {by("choice").length > 0 && (
          <>
            <h3 className="eyebrow mt-10">Complexity</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {by("choice").map((i) => (
                <label key={i.id} className="block rounded-lg border border-border bg-card p-4">
                  <span className="font-display text-sm font-semibold uppercase">{i.name}</span>
                  <select
                    value={Number(sel[i.id] ?? 0)}
                    onChange={(e) => set(i.id, Number(e.target.value))}
                    className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 focus:border-steel"
                  >
                    {choiceOptions(i).map((o, k) => (
                      <option key={o.label} value={k}>
                        {o.label}
                        {o.rate != null ? ` (+${money(o.rate)})` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </>
        )}

        {by("addon").length > 0 && (
          <>
            <h3 className="eyebrow mt-10">Optional add-ons</h3>
            <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
              {by("addon").map((i) => (
                <li key={i.id}>
                  <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 p-4 hover:bg-steel-soft">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[var(--steel)]"
                      checked={!!sel[i.id]}
                      onChange={(e) => set(i.id, e.target.checked)}
                    />
                    <span className="font-display font-semibold">{i.name}</span>
                    <Price v={i.rate} money={money} />
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <aside className="lg:sticky lg:top-48 lg:self-start">
        <div
          className="rounded-lg border border-steel/50 bg-card p-6 shadow-card"
          aria-live="polite"
        >
          <p className="eyebrow">Estimated investment</p>
          {offer.percent > 0 && est.total > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Original estimate <span className="line-through">{money(est.total)}</span>
            </p>
          )}
          <p
            className="mt-3 break-words text-4xl font-bold tabular-nums"
            data-testid="estimate-total"
          >
            {est.total > 0 ? money(offer.total) : "Quoted on request"}
          </p>
          {offer.percent > 0 && est.total > 0 && (
            <p className="mt-2 text-sm font-semibold text-steel">
              10% Christmas & New Year saving · confirmed in your quotation
            </p>
          )}
          {est.minimumApplied && (
            <p className="mt-2 text-xs text-muted-foreground">Minimum project charge applied.</p>
          )}
          {est.unpriced > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              Partial estimate: {est.unpriced} selected item{est.unpriced > 1 ? "s are" : " is"}{" "}
              quoted on request and not included yet.
            </p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            An estimate, not a binding quotation. We confirm scope and final price personally.
          </p>
          <Link
            to="/contact"
            search={{
              service: service.inquiry_service,
              service_key: service.key,
              currency,
              estimate: Math.round(est.total * 100) / 100,
              display: est.total > 0 ? money(est.total) : "Quote on request",
              items: summarise(service, sel).slice(0, 1500),
              selection: JSON.stringify(sel),
            }}
            className="btn-chrome mt-6 w-full"
          >
            Request this quote
          </Link>
        </div>
      </aside>
    </div>
  );
}

function BundleSection({
  bundle,
  all,
  sels,
  money,
  currency,
  now,
}: {
  bundle: PriceService;
  all: PriceService[];
  sels: Record<string, Selection>;
  money: (n: number) => string;
  currency: string;
  now: number | null;
}) {
  const parts = (bundle.bundle_includes ?? [])
    .map((k) => all.find((s) => s.key === k))
    .filter((s): s is PriceService => !!s);
  const totals = parts.map((p) => estimate(p, sels[p.key] ?? defaultSelection(p)).total);
  const total = bundleTotal(totals, bundle.bundle_discount_percent);
  const offer = seasonalEstimate(total, now);
  return (
    <section className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <p className="eyebrow">Package</p>
        <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
          <span className="text-chrome">{bundle.name}</span>
        </h2>
        <p className="mt-3 max-w-2xl text-foreground/85">{bundle.summary}</p>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {parts.map((p, i) => (
            <li key={p.key} className="bg-background p-5">
              <p className="font-display font-semibold uppercase">{p.name}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {(totals[i] ?? 0) > 0 ? money(totals[i] ?? 0) : "Quoted on request"}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-2xl font-bold">
            {offer.percent > 0 && total > 0 && (
              <span className="mr-3 text-sm font-normal text-muted-foreground line-through">
                {money(total)}
              </span>
            )}
            {total > 0 ? money(offer.total) : "Quoted on request"}
            {offer.percent > 0 && (
              <span className="ml-3 text-sm text-steel">10% seasonal saving</span>
            )}
            {bundle.bundle_discount_percent ? (
              <span className="ml-3 text-sm font-normal text-muted-foreground">
                includes {bundle.bundle_discount_percent}% package saving
              </span>
            ) : null}
          </p>
          <Link
            to="/contact"
            search={{
              service: bundle.inquiry_service,
              currency,
              estimate: Math.round(total * 100) / 100,
              display: total > 0 ? money(total) : "Quote on request",
              items: parts.map((p) => p.name).join("; "),
            }}
            className="btn-chrome"
          >
            Request the package
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Package estimate uses your selections for each included service above.
        </p>
      </div>
    </section>
  );
}
