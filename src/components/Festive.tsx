import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CAMPAIGN_ENDED_TEXT, NEW_YEAR_FROM, QUOTE_NOTE, timeLeft } from "@/lib/campaign";

/** Live clock, started after hydration so server and client render the same first frame. */
export function useCampaign() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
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
  const c = useCampaign();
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
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-1.5 text-xs">
        <p className="min-w-0 truncate font-display font-semibold tracking-[0.08em]">
          <span className="mr-1.5 text-gold" aria-hidden="true">
            ✦
          </span>
          <span className="hidden md:inline">{MSG_FULL}</span>
          <span className="md:hidden">{MSG_SHORT}</span>
        </p>
        <div
          className="flex shrink-0 items-center gap-1.5 font-display tabular-nums"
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

const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.7) % 12,
  dur: 12 + ((i * 3) % 9),
  size: 2 + (i % 3),
}));

/** Subtle falling snow; decorative, never blocks clicks, hidden for reduced motion. */
export function Snowfall({ count = 12 }: { count?: number }) {
  return (
    <div
      className="snowfall pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {FLAKES.slice(0, count).map((f, i) => (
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

/** Subtle glowing accent divider for section edges. */
export function FestiveLights() {
  return (
    <div className="festive-lights" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${(i % 6) * 0.4}s` }} />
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
      <Snowfall count={8} />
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
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${(i % 6) * 0.4}s` }} />
      ))}
    </div>
  );
}
