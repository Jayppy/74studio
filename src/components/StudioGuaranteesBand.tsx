import { Link } from "@tanstack/react-router";
import { STUDIO_SLAS } from "@/lib/studio-credibility";

export function StudioGuaranteesBand() {
  return (
    <section
      className="cv-auto w-full border-t border-border bg-card/70"
      aria-label="Studio turnaround and protection guarantees"
    >
      <div className="studio-frame py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Turnaround & protection SLA</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase sm:text-3xl">
              <span className="text-chrome">Predictable delivery. Protected masters.</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-display font-semibold uppercase tracking-[0.12em]">
            <Link to="/terms" className="link-steel whitespace-nowrap shrink-0">
              Studio Terms & SLA →
            </Link>
            <Link
              to="/privacy"
              className="text-muted-foreground transition hover:text-steel whitespace-nowrap shrink-0"
            >
              Privacy Policy →
            </Link>
          </div>
        </div>

        <dl className="mt-8 grid divide-y divide-border rounded-lg border border-border bg-background/60 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {STUDIO_SLAS.map((item) => (
            <div key={item.id} className="p-6">
              <dt className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-steel tabular-nums">
                {item.metric}
              </dt>
              <dd className="mt-2 font-display text-lg font-semibold uppercase text-foreground">
                {item.title}
              </dd>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
