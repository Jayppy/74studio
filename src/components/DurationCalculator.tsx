import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { seasonalEstimate } from "@/lib/campaign";
import { EDITING_CONDITIONS, EDITING_DISCLAIMER } from "@/lib/editing-pricing";
import { calculateDurationEstimate, formatServiceRate, type CatalogService } from "@/lib/pricing";

const DURATION_PRESETS = [0.5, 1, 2, 3, 4] as const;

export function DurationCalculator({
  catalog,
  money,
  currency,
  now,
  selectedKey,
  onSelectKey,
  currencyControl,
}: {
  catalog: CatalogService[];
  money: (usd: number) => string;
  currency: string;
  now: number | null;
  selectedKey: string;
  onSelectKey: (key: string) => void;
  currencyControl?: ReactNode;
}) {
  const navigate = useNavigate();
  const perMinuteServices = catalog.filter(
    (s) => s.active && s.pricingModel === "per_minute" && s.price != null,
  );
  const activeService =
    perMinuteServices.find((s) => s.key === selectedKey) ?? perMinuteServices[0];

  const [durationText, setDurationText] = useState("2");
  const parsedDuration = Number(durationText);
  const calc = calculateDurationEstimate(activeService?.price, parsedDuration);
  const offer = calc.original != null ? seasonalEstimate(calc.original, now) : null;

  useEffect(() => {
    if (!activeService && perMinuteServices[0]) {
      onSelectKey(perMinuteServices[0].key);
    }
  }, [activeService, perMinuteServices, onSelectKey]);

  if (!perMinuteServices.length || !activeService) {
    return null;
  }

  const rateDisplay = formatServiceRate(activeService, money);

  function handoff() {
    if (!activeService) return;
    const finalMinutes = calc.valid ? calc.minutes : 1;
    const summaryText = calc.valid
      ? `${activeService.name}; ${finalMinutes} finished min × ${rateDisplay.amount} / ${activeService.unit || "finished minute"}`
      : `${activeService.name}; duration to be confirmed`;

    void navigate({
      to: "/contact",
      search: {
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
            <p className="eyebrow">Duration-Based Project Estimator</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Estimate by Finished Runtime</span>
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Select a video format and enter the final delivered runtime in minutes. Prices reflect
              the finished creative asset you receive—never raw footage hours or hidden stage fees.
            </p>
          </div>
          {currencyControl}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8 rounded-lg border border-border bg-card p-6 shadow-card md:p-8">
            <div>
              <p className="eyebrow">1. Choose service category</p>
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
                  Supports decimals (e.g. 0.5, 1.5, 3)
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
            </div>

            <div className="border-t border-border pt-6">
              <p className="eyebrow">Value & Scope Highlights</p>
              <p className="mt-2 text-sm text-foreground/85">{activeService.summary}</p>
              <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                {EDITING_CONDITIONS.slice(0, 3).map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside
            className="self-start rounded-lg border border-steel/50 bg-card p-6 shadow-card lg:sticky lg:top-28"
            aria-live="polite"
          >
            <p className="eyebrow">Estimated Investment</p>
            <p className="mt-2 font-display text-lg font-semibold uppercase text-foreground">
              {activeService.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {calc.valid
                ? `${calc.minutes} finished ${calc.minutes === 1 ? "minute" : "minutes"} × ${rateDisplay.amount} / ${activeService.unit || "finished minute"}`
                : "Enter a finished duration to calculate"}
            </p>

            {offer && offer.percent > 0 && calc.original != null && (
              <p className="mt-4 text-sm text-muted-foreground">
                Original rate <span className="line-through">{money(calc.original)}</span>
              </p>
            )}

            <p
              className="mt-3 break-words font-display text-4xl font-bold tabular-nums text-foreground"
              data-testid="duration-estimate-total"
            >
              {offer ? money(offer.total) : "Custom quote"}
            </p>

            {offer && offer.percent > 0 && (
              <p className="mt-2 text-sm font-semibold text-steel">
                Includes {offer.percent}% seasonal offer · confirmed with your quotation
              </p>
            )}

            <div className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <p>Based on final finished video duration.</p>
              <p>{EDITING_DISCLAIMER}</p>
            </div>

            <Button
              type="button"
              onClick={handoff}
              disabled={!calc.valid}
              className="btn-chrome mt-6 h-auto w-full py-3"
            >
              {activeService.ctaLabel || "Get Started"} <ArrowUpRight />
            </Button>
          </aside>
        </div>
      </div>
    </section>
  );
}
