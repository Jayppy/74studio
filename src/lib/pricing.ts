/** Client-safe pricing types and maths. All rates are stored in the studio base currency (USD). */
export type PricingModel = "per_minute" | "fixed" | "custom";

export type CatalogService = {
  key: string;
  name: string;
  inquiry_service: string;
  summary: string;
  pricingModel: PricingModel;
  price: number | null;
  unit: string;
  ctaLabel: string;
  active: boolean;
  needsReview: boolean;
  reviewNote: string | null;
  route?: string;
  position: number;
};

export type CatalogV2ServiceOverride = {
  name?: string;
  summary?: string;
  pricingModel?: PricingModel;
  price?: number | null;
  unit?: string;
  ctaLabel?: string;
  active?: boolean;
  needsReview?: boolean;
  reviewNote?: string | null;
  migrated?: boolean;
};

export type CatalogV2Config = {
  version: 2;
  services: Record<string, CatalogV2ServiceOverride>;
};

export const CATALOG_V2_SETTINGS_KEY = "catalog_v2_config";

export function roundCurrencyAmount(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateDurationEstimate(
  ratePerMinute: number | null | undefined,
  durationMinutes: number,
): { valid: boolean; original: number | null; minutes: number } {
  if (
    ratePerMinute == null ||
    !Number.isFinite(ratePerMinute) ||
    ratePerMinute < 0 ||
    !Number.isFinite(durationMinutes) ||
    durationMinutes <= 0 ||
    durationMinutes > 240
  ) {
    return { valid: false, original: null, minutes: 0 };
  }
  const minutes = roundCurrencyAmount(durationMinutes);
  return {
    valid: true,
    original: roundCurrencyAmount(ratePerMinute * minutes),
    minutes,
  };
}

export function formatServiceRate(
  service: Pick<CatalogService, "pricingModel" | "price" | "unit">,
  formatFn: (usd: number) => string,
): { amount: string; unitLabel: string | null } {
  if (service.price == null || service.pricingModel === "custom") {
    return { amount: "Custom quote", unitLabel: service.unit || "Tailored to your release" };
  }
  if (service.pricingModel === "per_minute") {
    return {
      amount: formatFn(service.price),
      unitLabel: `per ${service.unit || "finished minute"}`,
    };
  }
  return {
    amount: formatFn(service.price),
    unitLabel: service.unit || "fixed investment",
  };
}

export type PriceOption = { label: string; rate: number | null };
export type PriceItem = {
  id: string;
  kind: "stage" | "quantity" | "choice" | "addon";
  name: string;
  description: string;
  rate: number | null;
  unit: string | null;
  included_units: number;
  max_units: number;
  options: PriceOption[];
};
export type PriceService = {
  key: string;
  name: string;
  inquiry_service: string;
  summary: string;
  minimum_charge: number | null;
  bundle_includes: string[] | null;
  bundle_discount_percent: number | null;
  items: PriceItem[];
};
/** Selection per item id: stage/addon = boolean, quantity = units, choice = option index. */
export type Selection = Record<string, boolean | number>;

export const DEFAULT_CHOICES: PriceOption[] = [
  { label: "Standard", rate: null },
  { label: "Advanced", rate: null },
  { label: "Premium", rate: null },
];

export function choiceOptions(item: PriceItem): PriceOption[] {
  return item.options.length ? item.options : DEFAULT_CHOICES;
}

export function defaultSelection(service: PriceService): Selection {
  const s: Selection = {};
  for (const i of service.items)
    s[i.id] =
      i.kind === "stage"
        ? true
        : i.kind === "addon"
          ? false
          : i.kind === "quantity"
            ? i.included_units
            : 0;
  return s;
}

/** Restores only valid values for this service; malformed or stale URL state is ignored. */
export function selectionFromParam(service: PriceService, raw: string | undefined): Selection {
  const base = defaultSelection(service);
  if (!raw) return base;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return base;
    const values = parsed as Record<string, unknown>;
    for (const item of service.items) {
      const value = values[item.id];
      if (item.kind === "stage" || item.kind === "addon") {
        if (typeof value === "boolean") base[item.id] = value;
      } else if (item.kind === "quantity") {
        if (typeof value === "number" && Number.isFinite(value))
          base[item.id] = Math.min(item.max_units, Math.max(0, Math.round(value)));
      } else if (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 0 &&
        value < choiceOptions(item).length
      ) {
        base[item.id] = value;
      }
    }
  } catch {
    /* Ignore invalid shared estimate state. */
  }
  return base;
}

/** Cost of one line in base currency; null when its rate is not set yet. 0 when not selected. */
export function lineCost(item: PriceItem, sel: Selection): number | null {
  const v = sel[item.id];
  if (item.kind === "stage" || item.kind === "addon") return v ? item.rate : 0;
  if (item.kind === "quantity") {
    const billable = Math.max(0, (typeof v === "number" ? v : 0) - item.included_units);
    if (billable === 0) return 0;
    return item.rate == null ? null : item.rate * billable;
  }
  const opt = choiceOptions(item)[typeof v === "number" ? v : 0];
  return opt ? (opt.rate ?? (opt.rate === 0 ? 0 : null)) : 0;
}

export type Estimate = {
  subtotal: number;
  total: number;
  unpriced: number;
  minimumApplied: boolean;
};

export function estimate(service: PriceService, sel: Selection): Estimate {
  let subtotal = 0,
    unpriced = 0;
  for (const i of service.items) {
    const c = lineCost(i, sel);
    if (c == null) unpriced++;
    else subtotal += c;
  }
  const min = service.minimum_charge ?? 0;
  const hasSelectedStage = service.items.some((i) => i.kind === "stage" && sel[i.id] === true);
  const minimumApplied = (subtotal > 0 || (hasSelectedStage && unpriced === 0)) && subtotal < min;
  return { subtotal, total: minimumApplied ? min : subtotal, unpriced, minimumApplied };
}

/** Bundle total = sum of included services' full totals minus the bundle discount. */
export function bundleTotal(parts: number[], discountPercent: number | null): number {
  const sum = parts.reduce((a, b) => a + b, 0);
  return sum * (1 - (discountPercent ?? 0) / 100);
}

/** Always converts from the base amount; never from an already converted figure. */
export function convert(base: number, rate: number | undefined): number {
  return base * (rate ?? 1);
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}
