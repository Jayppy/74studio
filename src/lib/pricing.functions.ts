import { createServerFn } from "@tanstack/react-start";
import { publicSupabase } from "@/lib/public-supabase";
import {
  fallbackPricingData,
  hydrateApprovedPricing,
  resolveCatalogServices,
  sortPricingServices,
} from "@/lib/pricing-defaults";
import type { PriceItem, PriceOption, PriceService } from "@/lib/pricing";

function toOptions(v: unknown): PriceOption[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((o) =>
    o && typeof o === "object" && typeof (o as { label?: unknown }).label === "string"
      ? [
          {
            label: (o as { label: string }).label,
            rate:
              typeof (o as { rate?: unknown }).rate === "number"
                ? (o as { rate: number }).rate
                : null,
          },
        ]
      : [],
  );
}

export const getPricing = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const db = publicSupabase();
    const [s, i, st] = await Promise.all([
      db.from("pricing_services").select("*").order("position"),
      db.from("pricing_items").select("*").order("position"),
      db.from("pricing_settings").select("key, value"),
    ]);
    if (s.error || i.error || !s.data?.length) return fallbackPricingData();
    const items = i.data ?? [];
    const services: PriceService[] = (s.data ?? []).map((r) => ({
      key: r.key,
      name: r.name,
      inquiry_service: r.inquiry_service,
      summary: r.summary,
      minimum_charge: r.minimum_charge == null ? null : Number(r.minimum_charge),
      bundle_includes: r.bundle_includes,
      bundle_discount_percent:
        r.bundle_discount_percent == null ? null : Number(r.bundle_discount_percent),
      items: items
        .filter((x) => x.service_key === r.key)
        .map((x): PriceItem => ({
          id: x.id,
          kind: x.kind as PriceItem["kind"],
          name: x.name,
          description: x.description,
          rate: x.rate == null ? null : Number(x.rate),
          unit: x.unit,
          included_units: x.included_units,
          max_units: x.max_units,
          options: toOptions(x.options),
        })),
    }));
    const settings: Record<string, string | null> = {};
    for (const r of st.data ?? []) settings[r.key] = r.value;
    const hydrated = sortPricingServices(hydrateApprovedPricing(services));
    const catalog = resolveCatalogServices(hydrated, settings);
    return { services: hydrated, catalog, settings };
  } catch {
    return fallbackPricingData();
  }
});
