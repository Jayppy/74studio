import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json, Tables } from "@/integrations/supabase/types";
import { APPROVED_2D_MINIMUM, APPROVED_2D_STAGE_RATES } from "@/lib/pricing-defaults";

type Service = Tables<"pricing_services">;
type Item = Tables<"pricing_items">;
type Setting = Tables<"pricing_settings">;
type OptionDraft = { label: string; rate: string };

const field =
  "mt-1 w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus:border-steel";
const numberField = `${field} min-w-0`;

function optionalNumber(value: string, label: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be a positive number or blank.`);
  return n;
}

function wholeNumber(value: string, label: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0)
    throw new Error(`${label} must be a whole number of zero or more.`);
  return n;
}

function optionDrafts(json: Json): OptionDraft[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const label = value["label"];
    const rate = value["rate"];
    return typeof label === "string"
      ? [{ label, rate: typeof rate === "number" ? String(rate) : "" }]
      : [];
  });
}

export function PricingAdmin() {
  const query = useQuery({
    queryKey: ["admin-pricing"],
    queryFn: async () => {
      const [services, items, settings] = await Promise.all([
        supabase.from("pricing_services").select("*").order("position"),
        supabase.from("pricing_items").select("*").order("position"),
        supabase.from("pricing_settings").select("*").order("key"),
      ]);
      if (services.error) throw services.error;
      if (items.error) throw items.error;
      if (settings.error) throw settings.error;
      return { services: services.data, items: items.data, settings: settings.data };
    },
  });
  const [active, setActive] = useState("");

  if (query.isPending) return <p className="mt-10 text-muted-foreground">Loading pricing…</p>;
  if (query.error)
    return <p className="mt-10 text-destructive">Could not load pricing: {query.error.message}</p>;

  const service = query.data.services.find((s) => s.key === active) ?? query.data.services[0];
  const policies = query.data.settings.filter((s) =>
    ["revision_policy", "turnaround_policy", "payment_terms"].includes(s.key),
  );

  return (
    <div className="mt-10">
      <div className="rounded-sm border border-border bg-card p-5">
        <h2 className="font-display text-xl font-semibold uppercase">Pricing rates</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          All rates are in US Dollars. Leave a rate blank to show “Quoted on request”; never enter
          an unapproved price.
        </p>
        <label className="mt-5 block max-w-xl">
          <span className="eyebrow">Service</span>
          <select
            className={field}
            value={service?.key ?? ""}
            onChange={(e) => setActive(e.target.value)}
          >
            {query.data.services.map((s) => (
              <option key={s.key} value={s.key}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {service && (
        <ServiceEditor
          key={service.key}
          service={service}
          items={query.data.items.filter((i) => i.service_key === service.key)}
        />
      )}
      <PolicyEditor settings={policies} />
    </div>
  );
}

function ServiceEditor({ service, items }: { service: Service; items: Item[] }) {
  const qc = useQueryClient();
  const [minimum, setMinimum] = useState(
    service.minimum_charge == null ? "" : String(service.minimum_charge),
  );
  const [discount, setDiscount] = useState(
    service.bundle_discount_percent == null ? "" : String(service.bundle_discount_percent),
  );
  const [rates, setRates] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.rate == null ? "" : String(i.rate)])),
  );
  const [included, setIncluded] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((i) => [i.id, String(i.included_units)])),
  );
  const [maximum, setMaximum] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((i) => [i.id, String(i.max_units)])),
  );
  const [options, setOptions] = useState<Record<string, OptionDraft[]>>(() =>
    Object.fromEntries(items.map((i) => [i.id, optionDrafts(i.options)])),
  );
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const minimumCharge = optionalNumber(minimum, "Minimum charge");
      const bundleDiscount = optionalNumber(discount, "Package discount");
      if (bundleDiscount != null && bundleDiscount > 100)
        throw new Error("Package discount cannot exceed 100%.");
      const updates = items.map((item) => {
        const max = wholeNumber(maximum[item.id] ?? "0", `${item.name} maximum`);
        const includedUnits = wholeNumber(included[item.id] ?? "0", `${item.name} included units`);
        if (includedUnits > max)
          throw new Error(`${item.name}: included units cannot exceed the maximum.`);
        const opts = (options[item.id] ?? []).map((o) => ({
          label: o.label,
          rate: optionalNumber(o.rate, `${item.name} — ${o.label}`),
        }));
        return supabase
          .from("pricing_items")
          .update({
            rate: optionalNumber(rates[item.id] ?? "", item.name),
            included_units: includedUnits,
            max_units: max,
            options: opts,
            updated_at: new Date().toISOString(),
          })
          .eq("id", item.id);
      });
      const serviceResult = await supabase
        .from("pricing_services")
        .update({
          minimum_charge: minimumCharge,
          bundle_discount_percent: bundleDiscount,
          updated_at: new Date().toISOString(),
        })
        .eq("key", service.key);
      if (serviceResult.error) throw serviceResult.error;
      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
      toast.success(`${service.name} rates saved`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-pricing"] }),
        qc.invalidateQueries({ queryKey: ["pricing"] }),
      ]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save pricing. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function applyApproved2D() {
    setMinimum(String(APPROVED_2D_MINIMUM));
    setRates((prev) => {
      const next = { ...prev };
      for (const item of items) {
        if (item.kind === "stage" && APPROVED_2D_STAGE_RATES[item.name] != null) {
          next[item.id] = String(APPROVED_2D_STAGE_RATES[item.name]);
        }
      }
      return next;
    });
    setOptions((prev) => {
      const next = { ...prev };
      for (const item of items) {
        if (item.kind === "choice" && next[item.id]?.length) {
          next[item.id] = next[item.id]!.map((opt, idx) =>
            idx === 0 && !opt.rate ? { ...opt, rate: "0" } : opt,
          );
        }
      }
      return next;
    });
    toast.success("Loaded approved $450 2D rates. Click Save service rates to publish.");
  }

  return (
    <section className="mt-6 rounded-sm border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold uppercase">{service.name}</h3>
        <div className="flex flex-wrap gap-2">
          {service.key === "2d_music_video" && (
            <button type="button" className="btn-line" disabled={busy} onClick={applyApproved2D}>
              Load approved $450 2D rates
            </button>
          )}
          <button className="btn-chrome" disabled={busy} onClick={save}>
            {busy ? "Saving…" : "Save service rates"}
          </button>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="eyebrow">Minimum project charge (USD)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            className={numberField}
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
            placeholder="Not set"
          />
        </label>
        {service.bundle_includes?.length ? (
          <label className="block text-sm">
            <span className="eyebrow">Package discount (%)</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              className={numberField}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="No discount"
            />
          </label>
        ) : null}
      </div>
      <ul className="mt-6 space-y-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-sm border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display font-semibold">{item.name}</p>
              <span className="eyebrow">{item.kind}</span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block text-xs text-muted-foreground">
                Rate (USD)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={numberField}
                  value={rates[item.id] ?? ""}
                  onChange={(e) => setRates({ ...rates, [item.id]: e.target.value })}
                  placeholder="Quoted on request"
                />
              </label>
              {item.kind === "quantity" && (
                <>
                  <label className="block text-xs text-muted-foreground">
                    Included units
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={numberField}
                      value={included[item.id] ?? "0"}
                      onChange={(e) => setIncluded({ ...included, [item.id]: e.target.value })}
                    />
                  </label>
                  <label className="block text-xs text-muted-foreground">
                    Maximum units
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={numberField}
                      value={maximum[item.id] ?? "0"}
                      onChange={(e) => setMaximum({ ...maximum, [item.id]: e.target.value })}
                    />
                  </label>
                </>
              )}
            </div>
            {item.kind === "choice" && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {(options[item.id] ?? []).map((option, index) => (
                  <label
                    key={`${item.id}-${option.label}`}
                    className="block text-xs text-muted-foreground"
                  >
                    {option.label} rate (USD)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={numberField}
                      value={option.rate}
                      onChange={(e) => {
                        const next = [...(options[item.id] ?? [])];
                        next[index] = { ...option, rate: e.target.value };
                        setOptions({ ...options, [item.id]: next });
                      }}
                      placeholder="Quoted on request"
                    />
                  </label>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      {!items.length && (
        <p className="mt-5 text-sm text-muted-foreground">
          This package uses the rates and selections from its included services.
        </p>
      )}
    </section>
  );
}

function PolicyEditor({ settings }: { settings: Setting[] }) {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(settings.map((s) => [s.key, s.value ?? ""])),
  );
  const [busy, setBusy] = useState(false);
  const labels: Record<string, string> = {
    revision_policy: "Revision policy",
    turnaround_policy: "Turnaround policy",
    payment_terms: "Payment terms",
  };

  async function save() {
    setBusy(true);
    const results = await Promise.all(
      settings.map((setting) =>
        supabase
          .from("pricing_settings")
          .update({
            value: values[setting.key]?.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq("key", setting.key),
      ),
    );
    setBusy(false);
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast.error(failed.error.message);
      return;
    }
    toast.success("Pricing policies saved");
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["admin-pricing"] }),
      qc.invalidateQueries({ queryKey: ["pricing"] }),
    ]);
  }

  return (
    <section className="mt-6 rounded-sm border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold uppercase">Quotation policies</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Blank policies use a general quotation message on the pricing page.
          </p>
        </div>
        <button className="btn-line" disabled={busy} onClick={save}>
          {busy ? "Saving…" : "Save policies"}
        </button>
      </div>
      <div className="mt-5 grid gap-4">
        {settings.map((setting) => (
          <label key={setting.key} className="block">
            <span className="eyebrow">{labels[setting.key] ?? setting.key}</span>
            <textarea
              rows={2}
              className={field}
              value={values[setting.key] ?? ""}
              onChange={(e) => setValues({ ...values, [setting.key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
