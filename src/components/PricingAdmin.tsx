import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import {
  CATALOG_V2_SETTINGS_KEY,
  formatMoney,
  formatServiceRate,
  type CatalogService,
  type CatalogV2Config,
  type PriceService,
  type PricingModel,
} from "@/lib/pricing";
import {
  buildCatalogV2SyncPayload,
  parseCatalogV2Config,
  resolveCatalogServices,
  serializeCatalogV2Config,
} from "@/lib/pricing-defaults";
import { LEGACY_PACKAGES_FOR_REVIEW } from "@/lib/editing-pricing";

type ServiceRow = Tables<"pricing_services">;
type ItemRow = Tables<"pricing_items">;
type SettingRow = Tables<"pricing_settings">;

const field =
  "mt-1 w-full rounded-sm border border-input bg-background px-3 py-2 text-sm outline-none focus:border-steel";
const numberField = `${field} min-w-0`;

function optionalNumber(value: string, label: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be zero, positive, or blank.`);
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function PricingAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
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

  const [activeKey, setActiveKey] = useState("video_editing");
  const [syncing, setSyncing] = useState(false);

  const settingsMap = useMemo(() => {
    const out: Record<string, string | null> = {};
    for (const s of query.data?.settings ?? []) out[s.key] = s.value;
    return out;
  }, [query.data?.settings]);

  const parsedConfig = useMemo(() => parseCatalogV2Config(settingsMap), [settingsMap]);

  const catalog = useMemo(() => {
    const rawServices: PriceService[] = (query.data?.services ?? []).map((s: ServiceRow) => ({
      key: s.key,
      name: s.name,
      inquiry_service: s.inquiry_service,
      summary: s.summary,
      minimum_charge: s.minimum_charge == null ? null : Number(s.minimum_charge),
      bundle_includes: s.bundle_includes,
      bundle_discount_percent:
        s.bundle_discount_percent == null ? null : Number(s.bundle_discount_percent),
      items: [],
    }));
    return resolveCatalogServices(rawServices, settingsMap);
  }, [query.data?.services, settingsMap]);

  if (query.isPending) return <p className="mt-10 text-muted-foreground">Loading pricing…</p>;
  if (query.error)
    return <p className="mt-10 text-destructive">Could not load pricing: {query.error.message}</p>;

  const selectedService = catalog.find((s) => s.key === activeKey) ?? catalog[0];
  const needsSync = catalog.some((s) => !parsedConfig.services[s.key]?.migrated);
  const flaggedServices = catalog.filter((s) => s.needsReview);
  const policies = query.data.settings.filter((s) =>
    ["revision_policy", "turnaround_policy", "payment_terms"].includes(s.key),
  );
  const serviceItems = query.data.items.filter((i) => i.service_key === selectedService?.key);

  async function syncCatalogDefaults() {
    setSyncing(true);
    try {
      const payload = buildCatalogV2SyncPayload(catalog);
      const nowIso = new Date().toISOString();

      const serviceOps = payload.serviceRows.map((row) =>
        supabase.from("pricing_services").upsert(
          {
            key: row.key,
            name: row.name,
            inquiry_service: row.inquiry_service,
            summary: row.summary,
            minimum_charge: row.minimum_charge,
            position: row.position,
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
      );

      const settingsOp = supabase.from("pricing_settings").upsert(
        {
          key: CATALOG_V2_SETTINGS_KEY,
          value: serializeCatalogV2Config(payload.config),
          updated_at: nowIso,
        },
        { onConflict: "key" },
      );

      const results = await Promise.all([...serviceOps, settingsOp]);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;

      toast.success("Value-based pricing synced to database.");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-pricing"] }),
        qc.invalidateQueries({ queryKey: ["pricing"] }),
      ]);
      await router.invalidate();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not sync pricing defaults to database.",
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="mt-10 space-y-8">
      <div className="rounded-sm border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-steel">Value-Based Catalog</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase">
              Service Rates & Public Visibility
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Every service displays one single price or per-finished-minute rate publicly. Changes
              saved here update the Pricing page, Duration Calculator, and service pages
              immediately.
            </p>
          </div>
          <button
            type="button"
            className="btn-line"
            disabled={syncing}
            onClick={syncCatalogDefaults}
          >
            {syncing
              ? "Syncing…"
              : needsSync
                ? "Sync v2 pricing defaults to DB"
                : "Re-sync catalog to DB"}
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-3 pr-4">Service</th>
                <th className="py-3 pr-4">Model</th>
                <th className="py-3 pr-4">Public Rate</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {catalog.map((svc) => {
                const formatted = formatServiceRate(svc, (usd) => formatMoney(usd, "USD"));
                const isSelected = svc.key === selectedService?.key;
                return (
                  <tr
                    key={svc.key}
                    className={isSelected ? "bg-steel-soft/60" : "hover:bg-background/40"}
                  >
                    <td className="py-3.5 pr-4">
                      <p className="font-display font-semibold uppercase text-foreground">
                        {svc.name}
                      </p>
                      {svc.needsReview && (
                        <p className="mt-0.5 text-xs font-medium text-steel">Needs manual review</p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-xs uppercase tracking-wider text-muted-foreground">
                      {svc.pricingModel === "per_minute"
                        ? "Per Finished Min"
                        : svc.pricingModel === "fixed"
                          ? "Fixed Asset"
                          : "Custom Quote"}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums text-foreground">
                      {formatted.amount}{" "}
                      {formatted.unitLabel && (
                        <span className="text-xs font-normal text-muted-foreground">
                          ({formatted.unitLabel})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-block text-xs font-semibold uppercase tracking-wider ${
                          svc.active ? "text-steel" : "text-muted-foreground"
                        }`}
                      >
                        {svc.active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveKey(svc.key)}
                        className={
                          isSelected
                            ? "btn-chrome px-3 py-1.5 text-xs"
                            : "btn-line px-3 py-1.5 text-xs"
                        }
                      >
                        {isSelected ? "Editing" : "Edit"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedService && (
        <ServiceEditor
          key={`${selectedService.key}-${selectedService.price ?? "null"}-${selectedService.pricingModel}-${selectedService.active}-${selectedService.needsReview}`}
          service={selectedService}
          existingConfig={parsedConfig}
          historicalItems={serviceItems}
        />
      )}

      <section className="rounded-sm border border-steel/40 bg-card p-6">
        <p className="eyebrow text-steel">Manual Administrator Review Required</p>
        <h3 className="mt-2 font-display text-xl font-bold uppercase">
          Items Flagged for Consolidation Decision
        </h3>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          In line with value-based single pricing, multi-tier packages and overlapping legacy
          bundles were removed from the public pricing page rather than guessing replacement prices.
          Review each flagged item below.
        </p>

        {flaggedServices.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider">
              Active Services Flagged ({flaggedServices.length})
            </h4>
            {flaggedServices.map((svc) => (
              <div
                key={svc.key}
                className="flex flex-wrap items-start justify-between gap-4 rounded-sm border border-border bg-background p-4"
              >
                <div className="max-w-2xl">
                  <p className="font-display font-semibold uppercase">
                    {svc.name} ·{" "}
                    <span className="text-steel">
                      {svc.price != null ? formatMoney(svc.price, "USD") : "Custom"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {svc.reviewNote || "Review single pricing consistency."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveKey(svc.key)}
                  className="btn-line px-3 py-1.5 text-xs"
                >
                  Review & Edit
                </button>
              </div>
            ))}
          </div>
        )}

        <details className="mt-6 rounded-sm border border-border bg-background p-4">
          <summary className="cursor-pointer font-display text-sm font-semibold uppercase tracking-wider">
            Archived Multi-Tier & Retainer Packages ({LEGACY_PACKAGES_FOR_REVIEW.length}) — Click to
            Inspect
          </summary>
          <p className="mt-2 text-xs text-muted-foreground">
            Preserved here as reference only. These Starter/Standard/Premium tiers, monthly retainer
            bands ($135 / $260 / $390), podcast bundles, and gaming tiers are no longer displayed
            publicly.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3">Legacy Group</th>
                  <th className="py-2 pr-3">Package</th>
                  <th className="py-2 pr-3">Former Price</th>
                  <th className="py-2">Admin Review Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {LEGACY_PACKAGES_FOR_REVIEW.map((pkg) => (
                  <tr key={pkg.id}>
                    <td className="py-2 pr-3 text-muted-foreground">{pkg.category}</td>
                    <td className="py-2 pr-3 font-semibold text-foreground">{pkg.name}</td>
                    <td className="py-2 pr-3 tabular-nums text-foreground">
                      {pkg.price != null
                        ? `${formatMoney(pkg.price, "USD")} (${pkg.unit})`
                        : pkg.unit}
                    </td>
                    <td className="py-2 text-muted-foreground">{pkg.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <PolicyEditor settings={policies} />
    </div>
  );
}

function ServiceEditor({
  service,
  existingConfig,
  historicalItems,
}: {
  service: CatalogService;
  existingConfig: CatalogV2Config;
  historicalItems: ItemRow[];
}) {
  const qc = useQueryClient();
  const router = useRouter();
  const [name, setName] = useState(service.name);
  const [summary, setSummary] = useState(service.summary);
  const [pricingModel, setPricingModel] = useState<PricingModel>(service.pricingModel);
  const [price, setPrice] = useState(service.price == null ? "" : String(service.price));
  const [unit, setUnit] = useState(service.unit);
  const [ctaLabel, setCtaLabel] = useState(service.ctaLabel);
  const [active, setActive] = useState(service.active);
  const [needsReview, setNeedsReview] = useState(service.needsReview);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const cleanName = name.trim();
      if (!cleanName) throw new Error("Service name cannot be blank.");
      const cleanSummary = summary.trim();
      if (!cleanSummary) throw new Error("Value description cannot be blank.");

      const numericPrice =
        pricingModel === "custom" ? null : optionalNumber(price, "Service price");
      if (pricingModel !== "custom" && numericPrice == null) {
        throw new Error("Enter a USD price or switch Pricing Model to Custom Quote.");
      }

      const cleanUnit =
        unit.trim() ||
        (pricingModel === "per_minute"
          ? "finished minute"
          : pricingModel === "fixed"
            ? "fixed investment"
            : "tailored to brief");
      const cleanCta = ctaLabel.trim() || "Get Started";
      const nowIso = new Date().toISOString();

      const nextConfig: CatalogV2Config = {
        version: 2,
        services: {
          ...existingConfig.services,
          [service.key]: {
            name: cleanName,
            summary: cleanSummary,
            pricingModel,
            price: numericPrice,
            unit: cleanUnit,
            ctaLabel: cleanCta,
            active,
            needsReview,
            reviewNote: service.reviewNote,
            migrated: true,
          },
        },
      };

      const [svcResult, settingsResult] = await Promise.all([
        supabase.from("pricing_services").upsert(
          {
            key: service.key,
            name: cleanName,
            inquiry_service: service.inquiry_service,
            summary: cleanSummary,
            minimum_charge: numericPrice,
            position: service.position,
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
        supabase.from("pricing_settings").upsert(
          {
            key: CATALOG_V2_SETTINGS_KEY,
            value: serializeCatalogV2Config(nextConfig),
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
      ]);

      if (svcResult.error) throw svcResult.error;
      if (settingsResult.error) throw settingsResult.error;

      toast.success(`${cleanName} updated across Pricing & Calculator.`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-pricing"] }),
        qc.invalidateQueries({ queryKey: ["pricing"] }),
      ]);
      await router.invalidate();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save service settings. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-sm border border-steel/50 bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-steel">Editing Service · {service.key}</p>
          <h3 className="mt-1 font-display text-xl font-bold uppercase">{service.name}</h3>
        </div>
        <button type="button" className="btn-chrome" disabled={busy} onClick={save}>
          {busy ? "Saving…" : "Save service changes"}
        </button>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="eyebrow">Service Name</span>
          <input
            type="text"
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="block text-sm">
          <span className="eyebrow">Pricing Model</span>
          <select
            className={field}
            value={pricingModel}
            onChange={(e) => {
              const nextModel = e.target.value as PricingModel;
              setPricingModel(nextModel);
              if (nextModel === "per_minute" && (!unit || unit === "fixed investment")) {
                setUnit("finished minute");
              }
            }}
          >
            <option value="per_minute">Per Finished Minute (Used in Duration Calculator)</option>
            <option value="fixed">Single Fixed Price</option>
            <option value="custom">Custom Quote (Price Hidden / Quoted on Request)</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="eyebrow">
            {pricingModel === "per_minute" ? "Rate per Finished Minute (USD)" : "Price (USD)"}
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            disabled={pricingModel === "custom"}
            className={numberField}
            value={pricingModel === "custom" ? "" : price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={pricingModel === "custom" ? "Quoted on request" : "e.g. 50"}
          />
        </label>

        <label className="block text-sm">
          <span className="eyebrow">Pricing Unit Label</span>
          <input
            type="text"
            className={field}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="e.g. finished minute, per cover, per asset"
          />
        </label>

        <label className="block text-sm">
          <span className="eyebrow">CTA Button Text</span>
          <input
            type="text"
            className={field}
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            placeholder="Get Started / Order This Service"
          />
        </label>

        <div className="flex flex-col justify-center gap-3 pt-4">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--steel)]"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Show this service publicly on `/pricing` and calculator
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--steel)]"
              checked={needsReview}
              onChange={(e) => setNeedsReview(e.target.checked)}
            />
            Flagged for admin consolidation review
          </label>
        </div>

        <label className="block text-sm sm:col-span-2">
          <span className="eyebrow">Value Proposition Description</span>
          <textarea
            rows={3}
            className={field}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </label>
      </div>

      {historicalItems.length > 0 && (
        <details className="mt-6 rounded-sm border border-border bg-background p-4">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Preserved Historical Stage Rows ({historicalItems.length}) — Read-only archive
          </summary>
          <p className="mt-2 text-xs text-muted-foreground">
            Legacy stage rows are retained untouched in the database for historical integrity and
            are no longer rendered publicly.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {historicalItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between border-b border-border/60 py-1.5 text-xs"
              >
                <span className="text-foreground/80">{item.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {item.rate != null ? formatMoney(Number(item.rate), "USD") : "—"}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function PolicyEditor({ settings }: { settings: SettingRow[] }) {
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
    <section className="rounded-sm border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold uppercase">Quotation policies</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Blank policies use a general quotation message on the pricing page.
          </p>
        </div>
        <button type="button" className="btn-line" disabled={busy} onClick={save}>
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
