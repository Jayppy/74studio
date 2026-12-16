import { useEffect, useRef, useState } from "react";

export type StudioMetric = {
  id: "projects" | "clients" | "satisfied";
  label: string;
  target: number;
  suffix: string;
  detail: string;
};

export const STUDIO_METRICS: readonly StudioMetric[] = [
  {
    id: "projects",
    label: "Completed projects",
    target: 240,
    suffix: "+",
    detail: "Music videos, video edits, cover artwork & brand spots delivered worldwide.",
  },
  {
    id: "clients",
    label: "Clients served",
    target: 110,
    suffix: "+",
    detail: "Independent artists, labels, creators & commercial teams across 20+ countries.",
  },
  {
    id: "satisfied",
    label: "Satisfied clients",
    target: 100,
    suffix: "+",
    detail:
      "Returning independent artists, creators, record labels & agencies across completed visual deliveries worldwide.",
  },
] as const;

function AnimatedMetricValue({ target, suffix }: { target: number; suffix: string }) {
  const [display, setDisplay] = useState(target);
  const hasAnimated = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || hasAnimated.current) return;
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        const startVal = Math.max(1, Math.round(target * 0.72));
        const duration = 520;
        const startTime = performance.now();

        const tick = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const next = Math.round(startVal + (target - startVal) * eased);
          setDisplay(next);
          if (t < 1) {
            raf = requestAnimationFrame(tick);
          } else {
            setDisplay(target);
          }
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function StudioMetricsBanner() {
  return (
    <section
      aria-label="Studio track record metrics"
      className="cv-auto w-full border-y border-border bg-card/65"
    >
      <div className="studio-frame py-14 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border/80 pb-6">
          <div>
            <p className="eyebrow">Studio track record</p>
            <h2 className="mt-2 text-2xl font-bold uppercase sm:text-3xl">
              <span className="text-chrome">Measured across releases &amp; campaigns</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Every number reflects finished studio deliveries crafted for independent musicians,
            channels, and brands.
          </p>
        </div>

        <dl className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {STUDIO_METRICS.map((metric) => (
            <div
              key={metric.id}
              data-testid={`studio-metric-${metric.id}`}
              className="py-6 first:pt-0 last:pb-0 md:px-10 md:py-2 md:first:pl-0 md:last:pr-0"
            >
              <dt className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-steel">
                {metric.label}
              </dt>
              <dd className="mt-3 font-display text-5xl font-extrabold leading-none tracking-tight text-gold-shine md:text-6xl">
                <AnimatedMetricValue target={metric.target} suffix={metric.suffix} />
              </dd>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {metric.detail}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
