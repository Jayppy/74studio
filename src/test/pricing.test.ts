import { describe, expect, it } from "vitest";
import {
  bundleTotal,
  calculateDurationEstimate,
  convert,
  defaultSelection,
  estimate,
  formatMoney,
  formatServiceRate,
  selectionFromParam,
  type PriceService,
} from "@/lib/pricing";

const svc: PriceService = {
  key: "x",
  name: "X",
  inquiry_service: "X",
  summary: "",
  minimum_charge: 500,
  bundle_includes: null,
  bundle_discount_percent: null,
  items: [
    {
      id: "a",
      kind: "stage",
      name: "A",
      description: "",
      rate: 100,
      unit: null,
      included_units: 0,
      max_units: 1,
      options: [],
    },
    {
      id: "b",
      kind: "stage",
      name: "B",
      description: "",
      rate: 300,
      unit: null,
      included_units: 0,
      max_units: 1,
      options: [],
    },
    {
      id: "q",
      kind: "quantity",
      name: "Min",
      description: "",
      rate: 200,
      unit: "minute",
      included_units: 1,
      max_units: 10,
      options: [],
    },
    {
      id: "c",
      kind: "choice",
      name: "Cx",
      description: "",
      rate: null,
      unit: null,
      included_units: 0,
      max_units: 1,
      options: [
        { label: "Std", rate: 0 },
        { label: "Pro", rate: 250 },
      ],
    },
    {
      id: "d",
      kind: "addon",
      name: "Add",
      description: "",
      rate: null,
      unit: null,
      included_units: 0,
      max_units: 1,
      options: [],
    },
  ],
};

describe("pricing estimate and duration math", () => {
  it("sums selected stages, applies the minimum charge", () => {
    expect(estimate(svc, defaultSelection(svc))).toMatchObject({
      subtotal: 400,
      total: 500,
      minimumApplied: true,
    });
  });
  it("removing a stage drops its cost; extra units beyond the included ones are charged", () => {
    const s = { ...defaultSelection(svc), a: false, q: 3, c: 1 };
    expect(estimate(svc, s).total).toBe(300 + 400 + 250);
  });
  it("an unpriced selected add-on is counted as awaiting quote, not as zero", () => {
    expect(estimate(svc, { ...defaultSelection(svc), d: true }).unpriced).toBe(1);
  });
  it("converts from the base amount and applies bundle discount", () => {
    expect(convert(100, 1500)).toBe(150000);
    expect(bundleTotal([100, 300], 10)).toBe(360);
  });
  it("formats per-minute, fixed, and custom catalog rates cleanly", () => {
    const fmt = (n: number) => formatMoney(n, "USD");
    expect(
      formatServiceRate({ pricingModel: "per_minute", price: 50, unit: "finished minute" }, fmt),
    ).toEqual({ amount: "$50.00", unitLabel: "per finished minute" });
    expect(formatServiceRate({ pricingModel: "fixed", price: 75, unit: "per cover" }, fmt)).toEqual(
      { amount: "$75.00", unitLabel: "per cover" },
    );
    expect(
      formatServiceRate({ pricingModel: "custom", price: null, unit: "tailored" }, fmt),
    ).toEqual({ amount: "Custom quote", unitLabel: "tailored" });
  });
  it("rounds floating-point duration multiplication accurately", () => {
    expect(calculateDurationEstimate(50, 1.33)).toEqual({
      valid: true,
      original: 66.5,
      minutes: 1.33,
    });
    expect(calculateDurationEstimate(80, 2.25)).toEqual({
      valid: true,
      original: 180,
      minutes: 2.25,
    });
  });
  it("restores valid shared selections and ignores malformed or out-of-range values", () => {
    const restored = selectionFromParam(svc, JSON.stringify({ a: false, q: 99, c: 1, d: true }));
    expect(restored).toMatchObject({ a: false, q: 10, c: 1, d: true });
    expect(selectionFromParam(svc, "not json")).toEqual(defaultSelection(svc));
    expect(selectionFromParam(svc, JSON.stringify({ a: "no", c: 20 }))).toEqual(
      defaultSelection(svc),
    );
  });
});
