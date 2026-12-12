import { useEffect, useState } from "react";

/** Free, keyless provider (open.er-api.com, ~160 currencies). Cached in the browser for 12 hours. */
const URL = "https://open.er-api.com/v6/latest/USD";
const KEY = "74s-fx-usd";
const TTL = 12 * 60 * 60 * 1000;
export type Fx = { rates: Record<string, number>; updated: string | null; error: boolean };

export function useExchangeRates(): Fx {
  const [fx, setFx] = useState<Fx>({ rates: { USD: 1 }, updated: null, error: false });
  useEffect(() => {
    let cancelled = false;
    try {
      const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
        at: number;
        rates: Record<string, number>;
        updated: string;
      } | null;
      if (c && Date.now() - c.at < TTL) {
        setFx({ rates: c.rates, updated: c.updated, error: false });
        return;
      }
    } catch {
      /* ignore bad cache */
    }
    fetch(URL)
      .then((r) => r.json())
      .then(
        (d: { result?: string; rates?: Record<string, number>; time_last_update_utc?: string }) => {
          if (cancelled) return;
          if (d.result !== "success" || !d.rates) throw new Error("bad response");
          const updated = d.time_last_update_utc ?? new Date().toUTCString();
          localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rates: d.rates, updated }));
          setFx({ rates: d.rates, updated, error: false });
        },
      )
      .catch(() => {
        if (!cancelled) setFx((f) => ({ ...f, error: true }));
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return fx;
}

let displayNamesCache: Intl.DisplayNames | null | undefined;
const symbolCache = new Map<string, string>();

export function currencyName(code: string): string {
  try {
    if (displayNamesCache === undefined) {
      displayNamesCache = new Intl.DisplayNames(["en"], { type: "currency" });
    }
    return displayNamesCache?.of(code) ?? code;
  } catch {
    displayNamesCache = null;
    return code;
  }
}

export function currencySymbol(code: string): string {
  const cached = symbolCache.get(code);
  if (cached !== undefined) return cached;
  try {
    const sym =
      new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
        currencyDisplay: "narrowSymbol",
      })
        .formatToParts(0)
        .find((part) => part.type === "currency")?.value ?? code;
    symbolCache.set(code, sym);
    return sym;
  } catch {
    symbolCache.set(code, code);
    return code;
  }
}
