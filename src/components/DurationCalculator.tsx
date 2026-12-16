import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Check, Clock, Film, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { seasonalEstimate } from "@/lib/campaign";
import {
  CREATOR_EDITING_PACKAGES,
  EDITING_CONDITIONS,
  EDITING_DISCLAIMER,
  EDITING_SERVICE,
  type CalculatorProjectTrack,
} from "@/lib/editing-pricing";
import { calculateDurationEstimate, formatServiceRate, type CatalogService } from "@/lib/pricing";

const DURATION_PRESETS = [0.5, 1, 2, 3, 4] as const;

export function DurationCalculator({
  catalog,
  money,
  currency,
  now,
  selectedKey,
  onSelectKey,
  initialTrack = "music",
  initialPackageId,
  currencyControl,
}: {
  catalog: CatalogService[];
  money: (usd: number) => string;
  currency: string;
  now: number | null;
  selectedKey: string;
  onSelectKey: (key: string) => void;
  initialTrack?: CalculatorProjectTrack;
  initialPackageId?: string;
  currencyControl?: ReactNode;
}) {
  const navigate = useNavigate();
  const perMinuteServices = catalog.filter(
    (s) => s.active && s.pricingModel === "per_minute" && s.price != null,
  );
  const activeService =
    perMinuteServices.find((s) => s.key === selectedKey) ?? perMinuteServices[0];

  const [track, setTrack] = useState<CalculatorProjectTrack>(initialTrack);
  const [selectedCreatorPkgId, setSelectedCreatorPkgId] = useState<string>(
    () =>
      CREATOR_EDITING_PACKAGES.find((p) => p.id === initialPackageId)?.id ??
      CREATOR_EDITING_PACKAGES[2]!.id,
  );
  const [durationText, setDurationText] = useState("2");

  useEffect(() => {
    setTrack(initialTrack);
  }, [initialTrack]);

  useEffect(() => {
    if (initialPackageId && CREATOR_EDITING_PACKAGES.some((p) => p.id === initialPackageId)) {
      setSelectedCreatorPkgId(initialPackageId);
    }
  }, [initialPackageId]);

  useEffect(() => {
    if (!activeService && perMinuteServices[0]) {
      onSelectKey(perMinuteServices[0].key);
    }
  }, [activeService, perMinuteServices, onSelectKey]);

  if (!perMinuteServices.length || !activeService) {
    return null;
  }

  const parsedDuration = Number(durationText);
  const calc = calculateDurationEstimate(activeService?.price, parsedDuration);
  const activeCreatorPkg =
    CREATOR_EDITING_PACKAGES.find((p) => p.id === selectedCreatorPkgId) ??
    CREATOR_EDITING_PACKAGES[0]!;

  const activeOriginalTotal =
    track === "music" ? (calc.valid ? calc.original : null) : activeCreatorPkg.priceUsd;
  const offer = activeOriginalTotal != null ? seasonalEstimate(activeOriginalTotal, now) : null;
  const rateDisplay = formatServiceRate(activeService, money);
  const showLongFormSwitchHint = track === "music" && calc.valid && calc.minutes > 15;

  function handoff() {
    if (track === "creator") {
      void navigate({
        to: "/contact",
        search: {
          mode: "editing",
          service: EDITING_SERVICE,
          service_key: activeCreatorPkg.id,
          currency,
          estimate: activeCreatorPkg.priceUsd,
          display: `${money(activeCreatorPkg.priceUsd)}${
            activeCreatorPkg.id === "weekly-creator-retainer"
              ? " / week"
              : activeCreatorPkg.id === "monthly-visual-partner"
                ? " / month"
                : ""
          }`,
          items: `${activeCreatorPkg.name} (${activeCreatorPkg.priceSuffix}) — ${activeCreatorPkg.sublabel}`,
        },
      });
      return;
    }

    if (!activeService) return;
    const finalMinutes = calc.valid ? calc.minutes : 1;
    const summaryText = calc.valid
      ? `${activeService.name}; ${finalMinutes} finished min × ${rateDisplay.amount} / ${activeService.unit || "finished minute"}`
      : `${activeService.name}; duration to be confirmed`;

    void navigate({
      to: "/contact",
      search: {
        mode: "editing",
        service: activeService.inquiry_service,
        service_key: activeService.key,
        currency,
        ...(calc.valid && calc.original != null
          ? {
              estimate: calc.original,
              display: money(calc.original),
              final_duration: String(finalMinutes),
            }
          : {
              display: "Custom quotation",
            }),
        items: summaryText,
      },
    });
  }

  return (
    <section
      id="duration-calculator"
      className="w-full scroll-mt-24 overflow-x-clip border-t border-border bg-background py-16 md:py-20"
    >
      <div className="studio-frame min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">Duration &amp; Package Estimator</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Estimate Your Post-Production</span>
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Choose per-minute math for 1–10 min music videos and short promos, or select a
              predictable flat package or retainer for YouTube episodes, podcasts, and social feeds.
            </p>
          </div>
          {currencyControl}
        </div>

        <div className="mt-8 rounded-lg border border-border bg-card p-5 shadow-card sm:p-6">
          <p className="eyebrow">Select Your Project Type:</p>
          <div
            className="mt-3 grid gap-3 md:grid-cols-2"
            role="radiogroup"
            aria-label="Select Your Project Type"
          >
            <button
              type="button"
              role="radio"
              aria-checked={track === "music"}
              data-testid="calculator-track-music"
              onClick={() => setTrack("music")}
              className={`flex items-start gap-3.5 rounded-md border p-4 text-left transition ${
                track === "music"
                  ? "border-steel bg-steel-soft ring-1 ring-steel/40"
                  : "border-border bg-background/60 hover:border-foreground/40"
              }`}
            >
              <Film
                className={`mt-0.5 h-5 w-5 shrink-0 ${track === "music" ? "text-steel" : "text-muted-foreground"}`}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold uppercase tracking-wider text-foreground">
                  Music Video / Short Promo
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  Calculated per finished minute starting at {money(50)}/min (ideal for 1–10 min
                  music and promotional releases).
                </span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={track === "creator"}
              data-testid="calculator-track-creator"
              onClick={() => setTrack("creator")}
              className={`flex items-start gap-3.5 rounded-md border p-4 text-left transition ${
                track === "creator"
                  ? "border-steel bg-steel-soft ring-1 ring-steel/40"
                  : "border-border bg-background/60 hover:border-foreground/40"
              }`}
            >
              <Tv
                className={`mt-0.5 h-5 w-5 shrink-0 ${track === "creator" ? "text-steel" : "text-muted-foreground"}`}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-display text-sm font-bold uppercase tracking-wider text-foreground">
                  YouTube / Podcast / Social
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  Flat package pricing starting at {money(180)} for up to 15 mins, {money(350)} for
                  45–90 min episodes, {money(500)}/week creator engines, or {money(600)}/month
                  retainers.
                </span>
              </span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8 rounded-lg border border-border bg-card p-6 shadow-card md:p-8">
            {track === "music" ? (
              <>
                <div>
                  <p className="eyebrow">1. Choose music &amp; promo category</p>
                  <div
                    className="mt-4 grid gap-3 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="Per-minute video service categories"
                  >
                    {perMinuteServices.map((svc) => {
                      const selected = svc.key === activeService.key;
                      const rate = formatServiceRate(svc, money);
                      return (
                        <button
                          key={svc.key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => onSelectKey(svc.key)}
                          className={`flex flex-col items-start rounded-md border p-4 text-left transition ${
                            selected
                              ? "border-steel bg-steel-soft ring-1 ring-steel/35"
                              : "border-border bg-background/60 hover:border-foreground/40"
                          }`}
                        >
                          <span className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                            {svc.name}
                          </span>
                          <span className="mt-2 font-display text-xl font-bold tabular-nums text-steel">
                            {rate.amount}{" "}
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                              {rate.unitLabel}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <label
                    htmlFor="calculator-duration-input"
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="eyebrow">2. Final delivered video duration (minutes)</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 text-steel" />
                      Ideal for 1–10 min music &amp; promo edits
                    </span>
                  </label>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Input
                      id="calculator-duration-input"
                      type="number"
                      min={0.1}
                      max={240}
                      step={0.25}
                      value={durationText}
                      onChange={(e) => setDurationText(e.target.value)}
                      aria-label="Final video duration in minutes"
                      className="h-12 max-w-[180px] text-lg font-semibold tabular-nums"
                    />
                    <div className="flex flex-wrap gap-2">
                      {DURATION_PRESETS.map((preset) => {
                        const isActive = calc.valid && calc.minutes === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDurationText(String(preset))}
                            className={`rounded-md border px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider transition ${
                              isActive
                                ? "border-steel bg-steel text-primary-foreground"
                                : "border-border bg-background text-foreground/80 hover:border-steel/60 hover:text-foreground"
                            }`}
                          >
                            {preset === 0.5 ? "30 sec (0.5m)" : `${preset} min`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!calc.valid && (
                    <p className="mt-3 text-sm text-destructive" role="alert">
                      Enter a duration between 0.1 and 240 finished minutes.
                    </p>
                  )}

                  {showLongFormSwitchHint && (
                    <div
                      className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-steel/45 bg-steel-soft p-3.5 text-xs"
                      role="note"
                    >
                      <p className="text-foreground/90">
                        Editing a long-form YouTube episode or podcast? Switch to flat packages so
                        you never pay per-minute math on 15–90 minute episodes.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTrack("creator")}
                        className="font-display font-semibold uppercase tracking-wider text-steel underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Switch to YouTube / Podcast Packages →
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-6">
                  <p className="eyebrow">Value &amp; Scope Highlights</p>
                  <p className="mt-2 text-sm text-foreground/85">{activeService.summary}</p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                    {EDITING_CONDITIONS.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="eyebrow">1. Select a flat package or retainer</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Predictable flat rates built for YouTubers, podcasters, sports channels,
                    independent artists, and content brands.
                  </p>
                  <div
                    className="mt-4 grid gap-3 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="YouTube, Podcast & Social flat packages and retainers"
                  >
                    {CREATOR_EDITING_PACKAGES.map((pkg) => {
                      const selected = pkg.id === activeCreatorPkg.id;
                      const convertedPrice = money(pkg.priceUsd);
                      const cadence =
                        pkg.id === "weekly-creator-retainer"
                          ? "per week"
                          : pkg.id === "monthly-visual-partner"
                            ? "per month"
                            : pkg.id === "single-short-clip"
                              ? "per clip"
                              : "flat package";
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          data-testid={`creator-pkg-${pkg.id}`}
                          onClick={() => setSelectedCreatorPkgId(pkg.id)}
                          className={`flex flex-col items-start rounded-md border p-4 text-left transition ${
                            selected
                              ? "border-steel bg-steel-soft ring-1 ring-steel/35"
                              : "border-border bg-background/60 hover:border-foreground/40"
                          }`}
                        >
                          <span className="flex w-full items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
                              {pkg.category === "retainer" ? "Retainer" : "Flat Package"}
                            </span>
                            {pkg.badge && (
                              <span className="rounded-sm border border-gold/45 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-gold">
                                {pkg.badge}
                              </span>
                            )}
                          </span>
                          <span className="mt-2 font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                            {pkg.name}
                          </span>
                          <span className="mt-2 font-display text-xl font-bold tabular-nums text-steel">
                            {convertedPrice}{" "}
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                              {cadence}
                            </span>
                          </span>
                          <span className="mt-1 text-xs text-muted-foreground">{pkg.sublabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <p className="eyebrow">Selected Package Scope</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                    {activeCreatorPkg.description}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
                      <span>
                        Client supplies raw footage, audio, and brand templates (optional).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
                      <span>
                        {activeCreatorPkg.id === "monthly-visual-partner"
                          ? "Includes 1 consolidated feedback round per weekly/monthly batch."
                          : "Includes two consolidated revision rounds within scope."}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
                      <span>
                        Turnaround windows start once deposit, brief, and source footage arrive.
                      </span>
                    </li>
                  </ul>
                </div>
              </>
            )}
          </div>

          <aside
            className="self-start rounded-lg border border-steel/50 bg-card p-6 shadow-card lg:sticky lg:top-28"
            aria-live="polite"
          >
            <p className="eyebrow">
              {track === "creator" ? "Selected Flat Package" : "Estimated Investment"}
            </p>
            <p className="mt-2 font-display text-lg font-semibold uppercase text-foreground">
              {track === "creator" ? activeCreatorPkg.name : activeService.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {track === "creator"
                ? `${activeCreatorPkg.priceSuffix} · ${activeCreatorPkg.sublabel}`
                : calc.valid
                  ? `${calc.minutes} finished ${calc.minutes === 1 ? "minute" : "minutes"} × ${rateDisplay.amount} / ${activeService.unit || "finished minute"}`
                  : "Enter a finished duration to calculate"}
            </p>

            {offer && offer.percent > 0 && activeOriginalTotal != null && (
              <p className="mt-4 text-sm text-muted-foreground">
                Original rate <span className="line-through">{money(activeOriginalTotal)}</span>
              </p>
            )}

            <p
              className="mt-3 break-words font-display text-4xl font-bold tabular-nums text-foreground"
              data-testid="duration-estimate-total"
            >
              {offer
                ? `${money(offer.total)}${
                    track === "creator" && activeCreatorPkg.id === "weekly-creator-retainer"
                      ? " / wk"
                      : track === "creator" && activeCreatorPkg.id === "monthly-visual-partner"
                        ? " / mo"
                        : ""
                  }`
                : "Custom quote"}
            </p>

            {offer && offer.percent > 0 && (
              <p className="mt-2 text-sm font-semibold text-steel">
                Includes {offer.percent}% seasonal offer · confirmed with your quotation
              </p>
            )}

            {track === "music" &&
              activeService.key === "video_editing" &&
              calc.valid &&
              calc.original != null &&
              calc.original < 150 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Note: Minimum supplied-footage music editing engagement is {money(150)}.
                </p>
              )}

            <div className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <p>
                {track === "creator"
                  ? "Flat rate — no per-minute overages on included episode length."
                  : "Based on final finished video duration."}
              </p>
              <p>{EDITING_DISCLAIMER}</p>
            </div>

            <Button
              type="button"
              onClick={handoff}
              disabled={track === "music" && !calc.valid}
              className="btn-chrome mt-6 h-auto w-full py-3"
            >
              {track === "creator"
                ? activeCreatorPkg.ctaLabel
                : activeService.ctaLabel || "Get Started"}{" "}
              <ArrowUpRight />
            </Button>
          </aside>
        </div>
      </div>
    </section>
  );
}
