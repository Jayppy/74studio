import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CAMPAIGN_ENDED_TEXT, NEW_YEAR_FROM, QUOTE_NOTE, timeLeft } from "@/lib/campaign";

/** Live clock, started after hydration so server and client render the same first frame.
 * Defaults to a single post-hydration snapshot (zero background timers); pass `{ tick: true }`
 * only where a live per-second countdown is rendered. */
export function useCampaign(options?: { tick?: boolean }) {
  const tick = options?.tick ?? false;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const current = Date.now();
      setNow(current);
      return current;
    };
    const initial = sync();
    if (!tick || timeLeft(initial).ended) return;

    let id: ReturnType<typeof setInterval> | null = null;
    const stop = () => {
      if (id !== null) {
        clearInterval(id);
        id = null;
      }
    };
    const start = () => {
      if (id !== null || document.hidden) return;
      id = setInterval(() => {
        const current = sync();
        if (timeLeft(current).ended) stop();
      }, 1000);
    };
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        const current = sync();
        if (!timeLeft(current).ended) start();
      }
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [tick]);

  const t = timeLeft(now ?? 0);
  return {
    now,
    ready: now !== null,
    ...t,
    ended: now !== null && t.ended,
    newYear: now !== null && now >= NEW_YEAR_FROM,
  };
}

const MSG_SHORT = "Christmas & New Year Special · 10% OFF all orders";
const MSG_FULL = "Christmas & New Year Special · 10% OFF all orders until Jan 10, 2027";
const pad = (n: number) => String(n).padStart(2, "0");

export function FestiveBanner() {
  const c = useCampaign({ tick: true });
  if (c.ended) {
    return (
      <div className="festive-banner py-1.5 text-center font-display text-xs font-semibold tracking-[0.12em]">
        {CAMPAIGN_ENDED_TEXT}
      </div>
    );
  }
  const units = [
    ["d", c.days],
    ["h", c.hours],
    ["m", c.minutes],
    ["s", c.seconds],
  ] as const;
  return (
    <div className="festive-banner" role="region" aria-label="Christmas and New Year special">
      <div className="studio-frame flex items-center justify-between gap-3 py-1.5 text-xs">
        <p className="min-w-0 truncate font-display font-semibold tracking-[0.06em]">
          <span className="mr-1.5 text-gold" aria-hidden="true">
            ✦
          </span>
          <span className="hidden md:inline">{MSG_FULL}</span>
          <span className="md:hidden">{MSG_SHORT}</span>
        </p>
        <div
          className="flex shrink-0 items-center gap-1.5 font-mono tabular-nums"
          aria-label="Time left in the offer"
        >
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-gold sm:inline">
            Ends in
          </span>
          {units.map(([l, v], i) => (
            <span key={l} className="flex items-baseline">
              <span className="text-xs font-bold text-festive-foreground">
                {c.ready ? pad(v) : "--"}
              </span>
              <span className="ml-0.5 text-[10px] uppercase text-gold">{l}</span>
              {i < 3 && (
                <span className="ml-1 text-gold/50" aria-hidden="true">
                  :
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const FLAKES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.9) % 12,
  dur: 13 + ((i * 3) % 8),
  size: 2 + (i % 3),
}));

/** Subtle falling snow; decorative, GPU-contained, never blocks clicks, hidden for reduced motion. */
export function Snowfall({ count = 8 }: { count?: number }) {
  const safeCount = Math.min(count, FLAKES.length);
  return (
    <div
      className="snowfall pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {FLAKES.slice(0, safeCount).map((f, i) => (
        <span
          key={i}
          style={{
            left: `${f.left}%`,
            animationDelay: `-${f.delay}s`,
            animationDuration: `${f.dur}s`,
            width: f.size,
            height: f.size,
          }}
        />
      ))}
    </div>
  );
}

/** Subtle static gold/silver accent divider for section edges (zero continuous repaints). */
export function FestiveLights() {
  return (
    <div className="festive-lights" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export function HeroPromo() {
  const c = useCampaign();
  if (c.ended) return null;
  return (
    <aside className="festive-card w-full p-5 lg:max-w-[340px]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
        ✦ {c.newYear ? "New Year" : "Christmas & New Year"} Offer
      </p>
      <p className="mt-2 font-display text-xl font-bold uppercase leading-tight">
        <span className="text-gold-shine">10% off all studio orders</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground/85">
        Book before Jan 10, 2027 across video editing, music videos and artwork.
      </p>
      <Link to="/contact" className="btn-gold mt-4 w-full">
        Claim 10% offer
      </Link>
      <p className="mt-2.5 text-[11px] leading-snug text-muted-foreground">{QUOTE_NOTE}</p>
    </aside>
  );
}

export function OfferStrip({ text }: { text: string }) {
  const c = useCampaign();
  if (c.ended) return null;
  return (
    <div className="festive-card flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <span className="text-gold" aria-hidden="true">
        ✦
      </span>
      <p className="flex-1 text-sm text-foreground/90 md:text-[15px]">
        <strong className="font-display uppercase tracking-wide text-gold">10% off</strong> · {text}
      </p>
    </div>
  );
}

export function ContactPromo() {
  const c = useCampaign();
  if (c.ended) return null;
  return (
    <div className="festive-card relative overflow-hidden p-6 md:p-8">
      <Snowfall count={6} />
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
        ✦ Christmas & New Year Special
      </p>
      <p className="mt-2 font-display text-2xl font-bold uppercase leading-tight">
        <span className="text-gold-shine">Make This Season Count.</span>
      </p>
      <p className="mt-2 text-foreground/90">
        Get 10% Off All Orders When You Book Before January 10, 2027.
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        Applies to every service in the list below. {QUOTE_NOTE} No promo code needed.
      </p>
    </div>
  );
}

/** Subtle seasonal hairline accent beneath the site header for the campaign period. */
export function FestiveGarland() {
  const c = useCampaign();
  if (c.ended) return null;
  return (
    <div className="festive-garland" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}
