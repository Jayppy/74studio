import { DELIVERY_PLATFORMS, VERIFIED_CLIENT_CREDITS } from "@/lib/studio-credibility";

export function ClientCreditsStrip() {
  return (
    <section
      className="border-b border-border bg-background/90"
      aria-label="Verified client credits and delivery platforms"
    >
      <div className="studio-frame py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Verified client credits</p>
            <ul className="mt-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm">
              {VERIFIED_CLIENT_CREDITS.map((credit, idx) => (
                <li key={credit.name} className="inline-flex items-baseline gap-2">
                  {idx > 0 && (
                    <span className="text-border select-none" aria-hidden="true">
                      /
                    </span>
                  )}
                  <span className="font-display font-semibold uppercase tracking-[0.06em] text-foreground">
                    {credit.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{credit.workType}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="shrink-0 border-t border-border/70 pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Delivery ready
            </p>
            <p className="mt-1 font-mono text-xs text-steel">{DELIVERY_PLATFORMS.join(" · ")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
