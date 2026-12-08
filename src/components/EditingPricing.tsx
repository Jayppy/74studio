import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EDITING_CATEGORIES,
  EDITING_PACKAGES,
  EDITING_CONDITIONS,
  EDITING_DISCLAIMER,
  EDITING_SERVICE,
  editingEstimate,
  type EditingInput,
} from "@/lib/editing-pricing";
import { EditingShowcases } from "@/components/EditingShowcases";
import type { ReactNode } from "react";

export function EditingPricing({
  money,
  currency,
  now,
  currencyControl,
}: {
  money: (n: number) => string;
  currency: string;
  now: number | null;
  currencyControl?: ReactNode;
}) {
  const navigate = useNavigate();
  const [input, setInput] = useState<EditingInput>({
    packageId: "essential",
    finalMinutes: 0.5,
    rawMinutes: 0,
    videos: 1,
    formats: 1,
    complexity: "Package scope",
    deadline: "",
    arrangement: "One-time",
  });
  const p = EDITING_PACKAGES.find((p) => p.id === input.packageId);
  const result = editingEstimate(input, now);
  const [category, setCategory] = useState("short");
  const update = (patch: Partial<EditingInput>) => setInput((s) => ({ ...s, ...patch }));
  const choose = (id: string) => {
    const next = EDITING_PACKAGES.find((p) => p.id === id);
    if (!next) return;
    setCategory(next.category);
    setInput({
      packageId: id,
      finalMinutes: next.finalMinutes ?? 1,
      rawMinutes: 0,
      videos: next.monthlyCount ?? 1,
      formats: 1,
      complexity: "Package scope",
      deadline: "",
      arrangement: next.monthlyCount ? "Monthly" : "One-time",
    });
  };
  const handoff = () => {
    const id = crypto.randomUUID();
    try {
      sessionStorage.setItem(
        `studio-editing:${id}`,
        JSON.stringify({
          ...input,
          content_type: EDITING_CATEGORIES.find((c) => c.id === category)?.name,
          package: p?.name,
        }),
      );
    } catch {
      /* The quote still works without storage. */
    }
    void navigate({
      to: "/contact",
      search: {
        service: EDITING_SERVICE,
        currency,
        editing_id: id,
        ...(!result.custom && result.original != null
          ? { estimate: result.original, ...(p?.monthlyCount ? { no_campaign: true } : {}) }
          : {}),
        display: result.custom
          ? "Personalised quote needed"
          : result.total != null
            ? `${money(result.total)}${p?.monthlyCount ? " / month" : ""}`
            : "Custom quotation",
        items: `${p?.name}; ${input.videos} videos; ${input.finalMinutes} min final; ${input.rawMinutes} min raw; ${input.formats} formats; ${input.arrangement}${result.custom ? "; indicative starting budget only" : ""}`,
      },
    });
  };
  return (
    <>
      <section
        id="editing-pricing"
        className="mx-auto max-w-7xl scroll-mt-32 border-t border-border px-5 py-16 md:py-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Supplied-footage editing · USD base rates</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">Video Editing & Content Production</span>
            </h2>
          </div>
          {currencyControl}
        </div>
        <p className="mt-5 max-w-3xl text-muted-foreground">
          Project-based edits and recurring creative partnerships. Filming, original AI footage and
          full campaign development are separately scoped.
        </p>
        {EDITING_CATEGORIES.map((c) => {
          const categoryNote =
            c.id === "gaming"
              ? "Larger source-footage requirements must receive a custom quotation."
              : c.id === "brand"
                ? "These prices cover editing of supplied footage, not filming, original production, AI-generated footage or complete advertising campaign development."
                : c.id === "monthly"
                  ? "Monthly pricing is based on Essential-style editing, agreed footage limits, agreed delivery schedules and one revision per video. Advanced and Signature editing is quoted separately or according to the agreed package."
                  : null;
          return (
            <div key={c.id} className="mt-14">
              <div className="border-b border-border pb-4">
                <h3 className="text-2xl font-semibold">{c.name}</h3>
                {categoryNote && (
                  <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{categoryNote}</p>
                )}
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {EDITING_PACKAGES.filter((p) => p.category === c.id).map((p) => (
                  <article
                    key={p.id}
                    className={`flex flex-col rounded-md border bg-card p-6 ${p.id === "monthly-8" ? "border-steel shadow-card" : "border-border"}`}
                  >
                    {p.id === "monthly-8" && <p className="eyebrow mb-3 text-steel">Recommended</p>}
                    <h4 className="text-xl font-semibold">{p.name}</h4>
                    <p className="mt-4 text-3xl font-bold tabular-nums">
                      {p.price == null
                        ? "Custom quotation"
                        : `${p.starting ? "From " : ""}${money(p.price)}`}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.monthlyCount
                        ? "per month"
                        : p.id === "essential" || p.id === "signature"
                          ? "per video"
                          : p.id === "stream-clip"
                            ? "per clip"
                            : p.price == null
                              ? "tailored to brief"
                              : p.starting
                                ? "starting estimate"
                                : "per project"}
                    </p>
                    <ul className="my-6 space-y-3 text-sm text-muted-foreground">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-steel" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant={p.id === "monthly-8" ? "default" : "outline"}
                      className="mt-auto whitespace-nowrap"
                      onClick={() => {
                        choose(p.id);
                        document
                          .getElementById("editing-estimator")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      Estimate this package <ArrowUpRight />
                    </Button>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
        <div id="editing-estimator" className="mt-20 scroll-mt-48 border-t border-border pt-10">
          <h3 className="text-3xl font-semibold uppercase">Your editing estimate</h3>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Service category
                <select
                  className="editing-input"
                  value={category}
                  onChange={(e) => {
                    const next = EDITING_PACKAGES.find((p) => p.category === e.target.value);
                    if (next) choose(next.id);
                  }}
                >
                  {EDITING_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Package
                <select
                  className="editing-input"
                  value={input.packageId}
                  onChange={(e) => choose(e.target.value)}
                >
                  {EDITING_PACKAGES.filter((p) => p.category === category).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              {(
                [
                  ["Final video duration (minutes)", "finalMinutes"],
                  ["Raw footage duration (minutes)", "rawMinutes"],
                  ["Number of videos", "videos"],
                  ["Number of output formats", "formats"],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className="text-sm font-semibold">
                  {label}
                  <Input
                    type="number"
                    min={key === "rawMinutes" ? 0 : key === "finalMinutes" ? 0.01 : 1}
                    step={key === "finalMinutes" || key === "rawMinutes" ? 0.01 : 1}
                    className="mt-2"
                    value={input[key]}
                    onChange={(e) => update({ [key]: Number(e.target.value) })}
                  />
                </label>
              ))}
              <label className="text-sm font-semibold">
                Editing complexity
                <select
                  className="editing-input"
                  value={input.complexity}
                  onChange={(e) => update({ complexity: e.target.value })}
                >
                  <option>Package scope</option>
                  <option>Custom motion / complex effects</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Deadline
                <Input
                  className="mt-2"
                  type="date"
                  value={input.deadline}
                  onChange={(e) => update({ deadline: e.target.value })}
                />
              </label>
              <label className="text-sm font-semibold">
                Arrangement
                <select
                  className="editing-input"
                  value={input.arrangement}
                  onChange={(e) => update({ arrangement: e.target.value })}
                >
                  <option>One-time</option>
                  <option>Monthly</option>
                </select>
              </label>
            </div>
            <aside
              className="rounded-md border border-steel/50 bg-card p-6 self-start"
              aria-live="polite"
            >
              <p className="eyebrow">
                {result.custom ? "Personalised quote needed" : "Indicative investment"}
              </p>
              <p data-testid="editing-total" className="mt-4 text-3xl font-bold tabular-nums">
                {result.total == null
                  ? "Custom quotation"
                  : `${result.custom ? "From " : ""}${money(result.total)}${p?.monthlyCount ? " / month" : ""}`}
              </p>
              {result.percent > 0 && result.original != null && (
                <p className="mt-3 text-sm text-steel">
                  Original {money(result.original)} · one 10% seasonal saving, confirmed at booking.
                </p>
              )}
              {p?.monthlyCount && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Fixed monthly package rate. No stacked seasonal discount.
                </p>
              )}
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {result.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-muted-foreground">{EDITING_DISCLAIMER}</p>
              <Button className="mt-5 w-full" onClick={handoff}>
                Request this estimate <ArrowUpRight />
              </Button>
            </aside>
          </div>
        </div>
        <div className="mt-14 border-t border-border pt-8">
          <h3 className="text-xl font-semibold">Before we begin</h3>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {EDITING_CONDITIONS.map((n) => (
              <li key={n}>• {n}</li>
            ))}
          </ul>
          <Link to="/video-editing" className="link-steel mt-6 inline-block">
            Explore editing services →
          </Link>
        </div>
      </section>
      <EditingShowcases />
    </>
  );
}
