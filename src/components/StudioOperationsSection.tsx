import { Link } from "@tanstack/react-router";
import {
  STUDIO_OPERATIONS_MODEL,
  STUDIO_PIPELINE_STAGES,
  STUDIO_SPECIALIST_BENCH,
} from "@/lib/studio-credibility";

export function StudioOperationsSection({ variant = "full" }: { variant?: "compact" | "full" }) {
  const isFull = variant === "full";

  return (
    <section
      id={isFull ? "studio-operations" : undefined}
      className="cv-auto w-full scroll-mt-24 border-t border-border bg-background"
      aria-label="How 74 STUDIO operates"
    >
      <div className="studio-frame py-20 md:py-24">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-end lg:gap-14">
          <div className="min-w-0">
            <p className="eyebrow">{STUDIO_OPERATIONS_MODEL.eyebrow}</p>
            <h2 className="mt-3 text-balance text-3xl font-bold uppercase leading-[1.02] sm:text-4xl md:text-5xl">
              <span className="text-chrome">{STUDIO_OPERATIONS_MODEL.headline}</span>
            </h2>
          </div>

          <div className="min-w-0">
            <p className="text-base leading-relaxed text-foreground/85">
              {STUDIO_OPERATIONS_MODEL.summary}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-display font-semibold uppercase tracking-[0.12em]">
              {isFull ? (
                <Link to="/contact" className="link-steel whitespace-nowrap shrink-0">
                  Brief our studio bench →
                </Link>
              ) : (
                <Link
                  to="/about"
                  hash="studio-operations"
                  className="link-steel whitespace-nowrap shrink-0"
                >
                  See how we operate →
                </Link>
              )}
              <Link
                to="/terms"
                className="text-muted-foreground transition hover:text-steel whitespace-nowrap shrink-0"
              >
                Turnaround SLAs & NDA →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Production pipeline · 4 controlled stages
          </p>
          <ol className="mt-5 grid divide-y divide-border rounded-lg border border-border bg-card/70 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {STUDIO_PIPELINE_STAGES.map((stage) => (
              <li key={stage.step} className="p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-steel tabular-nums">
                  {stage.step} · {stage.role}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold uppercase text-foreground">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{stage.detail}</p>
              </li>
            ))}
          </ol>
        </div>

        {isFull && (
          <div className="mt-14 border-t border-border pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Specialist bench · Dedicated craft leads</p>
                <h3 className="mt-2 text-2xl font-bold uppercase text-foreground sm:text-3xl">
                  Every discipline staffed by a specialist
                </h3>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Instead of one generalist stretching across six roles, each phase of your release is
                assigned to professionals who work in that discipline daily.
              </p>
            </div>

            <div className="mt-8 grid gap-x-10 gap-y-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-3">
              {STUDIO_SPECIALIST_BENCH.map((unit) => (
                <article
                  key={unit.code}
                  className="border-b border-border/70 pb-6 last:border-b-0 sm:border-b-0 sm:pb-0"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel tabular-nums">
                    {unit.code} · {unit.focus}
                  </p>
                  <h4 className="mt-2 font-display text-xl font-semibold uppercase text-foreground">
                    {unit.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {unit.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
