import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { CalendarCheck, Camera, FileDown, Film, Palette, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EDITING_SERVICE, isMusicService } from "@/lib/editing-pricing";
import { toast } from "sonner";
import { PageHero } from "@/components/SiteChrome";
import { DiscordLink } from "@/components/DiscordButton";
import { ContactPromo, useCampaign } from "@/components/Festive";
import { seasonalEstimate } from "@/lib/campaign";
import { convert, formatMoney } from "@/lib/pricing";
import { useExchangeRates } from "@/lib/use-currency";
import { supabase } from "@/integrations/supabase/client";
import { pageHead, SERVICES, SITE_URL, SOCIALS, STUDIO_EMAIL } from "@/lib/site";

export type ContactMode = "filming" | "editing" | "partner" | "artwork";

type ContactSearch = {
  mode?: ContactMode;
  service?: string;
  service_key?: string;
  currency?: string;
  estimate?: number;
  display?: string;
  items?: string;
  final_duration?: string;
  selection?: string;
  brief_id?: string;
  editing_id?: string;
  no_campaign?: boolean;
  call?: string;
};

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const out: ContactSearch = {};
    const str = (k: string, max: number) =>
      typeof search[k] === "string" ? String(search[k]).slice(0, max) : undefined;
    const mode = str("mode", 20);
    if (mode === "filming" || mode === "editing" || mode === "partner" || mode === "artwork") {
      out.mode = mode;
    }
    const service = str("service", 200);
    if (service) out.service = service;
    const serviceKey = str("service_key", 80);
    if (serviceKey) out.service_key = serviceKey;
    const currency = str("currency", 3);
    if (currency && /^[A-Z]{3}$/.test(currency)) out.currency = currency;
    const est = Number(search["estimate"]);
    if (Number.isFinite(est) && est >= 0) out.estimate = est;
    const display = str("display", 60);
    if (display) out.display = display;
    const items = str("items", 1500);
    if (items) out.items = items;
    const finalDuration = str("final_duration", 40);
    if (finalDuration) out.final_duration = finalDuration;
    const selection = str("selection", 8000);
    if (selection) out.selection = selection;
    const editingId = str("editing_id", 36);
    if (editingId && /^[0-9a-f-]{36}$/.test(editingId)) out.editing_id = editingId;
    if (search["no_campaign"] === true || search["no_campaign"] === "true") out.no_campaign = true;
    const briefId = str("brief_id", 36);
    if (briefId && /^[0-9a-f-]{36}$/.test(briefId)) out.brief_id = briefId;
    const call = str("call", 20);
    if (call === "15min") out.call = call;
    return out;
  },
  head: () =>
    pageHead(
      "Contact 74 Studio | Request a Production Quote",
      "Tell 74 Studio about your music video shoot, creative direction, post-production edit, cover artwork or label/agency release to receive a quote.",
      "/contact",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact 74 Studio",
          url: `${SITE_URL}/contact`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          mainEntity: { "@id": `${SITE_URL}/#organization` },
        },
      },
    ),
  component: Contact,
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  project_name: z.string().trim().max(200).optional(),
  service: z.enum(SERVICES, { message: "Choose a service" }),
  deadline: z.string().trim().max(100).optional(),
  runtime: z.string().trim().max(100).optional(),
  budget: z.string().trim().max(120, "Budget must be less than 120 characters").optional(),
  music_link: z
    .union([z.literal(""), z.string().trim().url("Enter a full link (https://...)").max(500)])
    .optional(),
  platform: z.string().trim().max(100).optional(),
  content_type: z.string().trim().max(200).optional(),
  final_duration: z.string().trim().max(100).optional(),
  raw_footage_duration: z.string().trim().max(100).optional(),
  video_count: z
    .string()
    .trim()
    .max(20)
    .refine(
      (v) => !v || (/^\d+$/.test(v) && Number(v) > 0 && Number(v) <= 10000),
      "Enter a positive whole number",
    )
    .optional(),
  arrangement: z.string().trim().max(60).optional(),
  profile_url: z
    .union([z.literal(""), z.string().trim().url("Enter a full link (https://...)").max(500)])
    .optional(),
  references_text: z.string().trim().max(2000).optional(),
  description: z.string().trim().min(10, "Tell us a bit more (at least 10 characters)").max(5000),
});

const MODE_OPTIONS: {
  id: ContactMode;
  label: string;
  hint: string;
  defaultService: (typeof SERVICES)[number];
  icon: typeof Camera;
}[] = [
  {
    id: "filming",
    label: "Music Video & Filming",
    hint: "Shoots, direction, 2D/3D & full production",
    defaultService: "Full Music Video Production (Direction + Filming + Post)",
    icon: Camera,
  },
  {
    id: "artwork",
    label: "Visualizers & Artwork",
    hint: "Cover art, visualizers, lyric & release suites",
    defaultService: "Album Cover Artwork (Non-AI / Human-Designed)",
    icon: Palette,
  },
  {
    id: "editing",
    label: "Video Editing & Retainers",
    hint: "Music $50/min · Flat YouTube, podcast & retainers",
    defaultService: "Short-Form/Long-Form Editing",
    icon: Film,
  },
  {
    id: "partner",
    label: "Label / Agency Partner",
    hint: "Multi-artist calendars & agency volume",
    defaultService: "Label / Management Multi-Artist Partnership",
    icon: Users,
  },
];

export const PROJECT_TYPES = [
  "Music video production",
  "Music video editing",
  "Cinematic promotional video",
  "Artist promotional content",
  "Visualizer or lyric video",
  "Animation and motion graphics",
  "Full-service visual production",
  "Other",
] as const;

const FILMING_PROMO_ADDONS = [
  "Short-form promotional edits",
  "Vertical 9:16 social versions",
  "Release teasers & trailers",
  "Behind-the-scenes edit (if footage available)",
] as const;

const PARTNER_DELIVERABLES = [
  "On-location music video filming",
  "Music video post-production editing",
  "Visualizers & Spotify Canvas",
  "Kinetic lyric videos",
  "9:16 vertical social cut-downs",
  "Human-designed release artwork",
] as const;

const field =
  "mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-base text-foreground outline-none transition hover:border-foreground/50 focus:border-steel focus:ring-2 focus:ring-steel/30 aria-[invalid=true]:border-destructive";

function inferInitialMode(search: ContactSearch): ContactMode {
  if (search.mode) return search.mode;
  if (
    search.editing_id ||
    search.service === EDITING_SERVICE ||
    search.service_key === "video_editing"
  ) {
    return "editing";
  }
  if (
    search.service_key === "album_cover" ||
    search.service_key === "visualizer" ||
    search.service_key === "single_release" ||
    /Cover Artwork|Visualizer|Lyric|Single Release/.test(search.service ?? "")
  ) {
    return "artwork";
  }
  if (/Label|Agency|Partner/.test(search.service ?? "")) {
    return "partner";
  }
  return "filming";
}

function Contact() {
  const search = Route.useSearch();
  const initialMode = inferInitialMode(search);
  const [mode, setMode] = useState<ContactMode>(initialMode);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const initialService =
    (SERVICES as readonly string[]).includes(search.service ?? "") && search.service
      ? search.service
      : (MODE_OPTIONS.find((m) => m.id === initialMode)?.defaultService ??
        "Full Music Video Production (Direction + Filming + Post)");

  const initialProjectType =
    initialMode === "editing"
      ? "Music video editing"
      : initialMode === "artwork"
        ? "Visualizer or lyric video"
        : /Animation|2D|3D/i.test(search.service ?? "")
          ? "Animation and motion graphics"
          : /Full Music Video/i.test(search.service ?? "")
            ? "Full-service visual production"
            : "Music video production";

  const [selectedService, setSelectedService] = useState(initialService);
  const [projectType, setProjectType] = useState<string>(initialProjectType);
  const [editingDefaults, setEditingDefaults] = useState<Record<string, string>>({});
  const [promoAddons, setPromoAddons] = useState<string[]>([]);
  const [partnerDeliverables, setPartnerDeliverables] = useState<string[]>([]);
  const [wantsDiscoveryCall, setWantsDiscoveryCall] = useState(search.call === "15min");
  const [requireMutualNda, setRequireMutualNda] = useState(false);

  useEffect(() => {
    if (!search.editing_id) return;
    try {
      const stored: unknown = JSON.parse(
        sessionStorage.getItem(`studio-editing:${search.editing_id}`) ?? "null",
      );
      if (!stored || typeof stored !== "object" || Array.isArray(stored)) return;
      const draft = stored as Record<string, unknown>;
      const values: Record<string, string> = {};
      for (const [target, source] of [
        ["final_duration", "finalMinutes"],
        ["raw_footage_duration", "rawMinutes"],
        ["video_count", "videos"],
        ["arrangement", "arrangement"],
        ["deadline", "deadline"],
        ["content_type", "content_type"],
      ]) {
        if (!target || !source) continue;
        const value = draft[source];
        if (typeof value === "string" || typeof value === "number")
          values[target] = String(value).slice(0, 200);
      }
      setEditingDefaults(values);
    } catch {
      /* The form stays usable without the optional draft. */
    }
  }, [search.editing_id]);

  const [description, setDescription] = useState("");
  useEffect(() => {
    if (!search.brief_id) return;
    try {
      setDescription(
        sessionStorage.getItem(`studio-brief:${search.brief_id}`)?.slice(0, 5000) ?? "",
      );
    } catch {
      /* The form remains usable without browser storage. */
    }
  }, [search.brief_id]);

  const [quote, setQuote] = useState(search.estimate != null || search.items ? search : null);
  const campaign = useCampaign();
  const fx = useExchangeRates();
  const quoteOffer =
    quote?.estimate != null
      ? seasonalEstimate(quote.estimate, quote.no_campaign ? null : campaign.now)
      : null;
  const quoteMoney = (usd: number) => {
    const currency = quote?.currency ?? "USD";
    const rate = currency === "USD" ? 1 : fx.rates[currency];
    return formatMoney(convert(usd, rate), rate == null ? "USD" : currency);
  };

  function handleModeChange(nextMode: ContactMode) {
    setMode(nextMode);
    setErrors({});
    const opt = MODE_OPTIONS.find((m) => m.id === nextMode);
    if (opt) {
      setSelectedService(opt.defaultService);
    }
    setProjectType(
      nextMode === "editing"
        ? "Music video editing"
        : nextMode === "artwork"
          ? "Visualizer or lyric video"
          : nextMode === "partner"
            ? "Full-service visual production"
            : "Music video production",
    );
  }

  function toggleSelection(item: string, list: string[], setList: (next: string[]) => void) {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const extraNotes: string[] = [];
    if (raw["project_type"]?.trim()) {
      extraNotes.push(`Project type: ${raw["project_type"].trim()}`);
    }
    if (raw["project_location"]?.trim()) {
      extraNotes.push(`Project location (city and country): ${raw["project_location"].trim()}`);
    }
    if (raw["has_filming_crew"]?.trim()) {
      extraNotes.push(`Do you already have a filming crew?: ${raw["has_filming_crew"].trim()}`);
    }
    if (raw["needs_local_coordination"]?.trim()) {
      extraNotes.push(
        `Do you need 74 STUDIO to coordinate local production?: ${raw["needs_local_coordination"].trim()}`,
      );
    }
    if (raw["expected_deliverables"]?.trim()) {
      extraNotes.push(`Expected deliverables: ${raw["expected_deliverables"].trim()}`);
    }

    if (mode === "filming") {
      if (raw["song_title"]?.trim()) extraNotes.push(`Song title: ${raw["song_title"].trim()}`);
      if (raw["music_genre"]?.trim()) extraNotes.push(`Genre: ${raw["music_genre"].trim()}`);
      if (raw["video_type"]?.trim()) extraNotes.push(`Video approach: ${raw["video_type"].trim()}`);
      if (raw["concept_status"]?.trim())
        extraNotes.push(`Concept status: ${raw["concept_status"].trim()}`);
      if (raw["creative_direction_needed"]?.trim())
        extraNotes.push(`Creative direction required: ${raw["creative_direction_needed"].trim()}`);
      if (promoAddons.length)
        extraNotes.push(`Additional promo deliverables: ${promoAddons.join(", ")}`);
    } else if (mode === "partner") {
      if (raw["partner_role"]?.trim()) extraNotes.push(`Role: ${raw["partner_role"].trim()}`);
      if (raw["nda_required"]?.trim())
        extraNotes.push(`NDA / Confidentiality: ${raw["nda_required"].trim()}`);
      if (partnerDeliverables.length)
        extraNotes.push(`Target deliverables: ${partnerDeliverables.join(", ")}`);
    }

    if (wantsDiscoveryCall) {
      const callSummary = [
        "15-Minute Creative Discovery Call requested",
        raw["call_window"]?.trim() ? `Preferred window: ${raw["call_window"].trim()}` : "",
        raw["call_channel"]?.trim() ? `Channel: ${raw["call_channel"].trim()}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      extraNotes.push(callSummary);
    }
    if (requireMutualNda) {
      extraNotes.push(
        "Mutual NDA countersignature requested prior to unreleased track/stem transfer",
      );
    }

    const composedDescription = extraNotes.length
      ? `${raw["description"]?.trim() ?? ""}\n\n[Structured Brief Details]\n${extraNotes.join("\n")}`.slice(
          0,
          5000,
        )
      : (raw["description"] ?? "");

    const normalizedRaw: Record<string, string> = {
      ...raw,
      service: selectedService || raw["service"] || "",
      content_type:
        raw["content_type"] ||
        [raw["project_type"], raw["video_type"], raw["music_genre"]]
          .filter(Boolean)
          .join(" · ")
          .slice(0, 200) ||
        (mode === "partner" ? partnerDeliverables.join(", ").slice(0, 200) : ""),
      description: composedDescription,
    };

    const parsed = contactSchema.safeParse(normalizedRaw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    let submitError: unknown = null;
    try {
      const { error } = await supabase.from("inquiries").insert({
        name: parsed.data.name,
        email: parsed.data.email,
        service: parsed.data.service,
        description: parsed.data.description,
        project_name: parsed.data.project_name || null,
        deadline: parsed.data.deadline || null,
        runtime: parsed.data.runtime || null,
        budget: parsed.data.budget || null,
        music_link: isMusicService(parsed.data.service) ? parsed.data.music_link || null : null,
        platform: parsed.data.platform || null,
        content_type: parsed.data.content_type || null,
        final_duration: parsed.data.final_duration || null,
        raw_footage_duration: parsed.data.raw_footage_duration || null,
        video_count: parsed.data.video_count || null,
        arrangement: parsed.data.arrangement || null,
        profile_url: parsed.data.profile_url || null,
        references_text: parsed.data.references_text || null,
        currency: quote?.currency ?? null,
        estimate: quote
          ? {
              service: quote.service ?? null,
              base_currency: "USD",
              base_total: quote.estimate ?? null,
              seasonal_percent: seasonalEstimate(
                quote.estimate ?? 0,
                quote.no_campaign ? null : Date.now(),
              ).percent,
              seasonal_base_total: seasonalEstimate(
                quote.estimate ?? 0,
                quote.no_campaign ? null : Date.now(),
              ).total,
              display_total:
                quote.estimate != null && quote.estimate > 0
                  ? quoteMoney(
                      seasonalEstimate(quote.estimate, quote.no_campaign ? null : Date.now()).total,
                    )
                  : (quote.display ?? null),
              selections: quote.items ?? null,
              binding: false,
            }
          : null,
      });
      submitError = error;
    } catch (err) {
      submitError = err;
    } finally {
      setBusy(false);
    }
    if (submitError) {
      toast.error(
        `Could not send inquiry automatically. Please try again or email ${STUDIO_EMAIL} directly.`,
      );
      return;
    }
    form.reset();
    setPromoAddons([]);
    setPartnerDeliverables([]);
    setWantsDiscoveryCall(false);
    setRequireMutualNda(false);
    if (search.editing_id) {
      try {
        sessionStorage.removeItem(`studio-editing:${search.editing_id}`);
      } catch {
        /* Optional draft cleanup. */
      }
    }
    setDescription("");
    if (search.brief_id) {
      try {
        sessionStorage.removeItem(`studio-brief:${search.brief_id}`);
      } catch {
        /* Optional draft cleanup. */
      }
    }
    setQuote(null);
    setSent(true);
    toast.success("Inquiry received. We'll be in touch.");
  }

  const presetService = (SERVICES as readonly string[]).includes(search.service ?? "")
    ? search.service
    : "";

  return (
    <>
      <PageHero eyebrow="Start a project" title="Tell us what you're releasing.">
        Whether you need on-location music video filming, creative direction, post-production from
        existing footage, release artwork, or a roster partnership, share what you know
        today—partial details are completely fine.
      </PageHero>
      <section className="studio-frame grid gap-16 pb-28 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          <ContactPromo />
          {sent ? (
            <div className="rounded-lg border border-steel/50 bg-card p-10 shadow-card">
              <h2 className="text-3xl font-bold uppercase">Thank you.</h2>
              <p className="mt-4 text-muted-foreground">
                Your inquiry has been received. We review every project personally and will reply to
                the email you provided with your tailored quote and next steps.
              </p>
              <div className="mt-8 rounded-md border border-border bg-background p-6">
                <p className="font-display text-lg font-semibold uppercase">
                  Want a quicker response?
                </p>
                <p className="mt-2 text-muted-foreground">
                  Chat with our team on Discord to talk through your project in real time.
                </p>
                <DiscordLink className="mt-5" />
              </div>
              <button className="btn-line mt-8" onClick={() => setSent(false)}>
                Send another inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="grid gap-6 rounded-lg border border-border bg-card p-5 shadow-card sm:grid-cols-2 md:p-10"
            >
              <div className="sm:col-span-2">
                <p className="eyebrow">1 · Choose inquiry focus</p>
                <div
                  className="mt-3 grid gap-2.5 sm:grid-cols-2"
                  role="tablist"
                  aria-label="Inquiry mode"
                >
                  {MODE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleModeChange(opt.id)}
                        className={`flex items-start gap-3 rounded-md border p-3.5 text-left transition ${
                          active
                            ? "border-steel bg-steel-soft text-foreground"
                            : "border-border bg-background/70 text-foreground/80 hover:border-foreground/40"
                        }`}
                      >
                        <Icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-steel" : "text-muted-foreground"}`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="block font-display text-xs font-bold uppercase tracking-[0.1em]">
                            {opt.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {opt.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {quote && (
                <div
                  className="rounded-md border border-steel/50 bg-background p-5 sm:col-span-2"
                  data-testid="estimate-summary"
                >
                  <p className="eyebrow">Your pricing estimate</p>
                  {quote.service && (
                    <p className="mt-2 font-display text-lg font-semibold uppercase">
                      {quote.service}
                    </p>
                  )}
                  {quoteOffer && quoteOffer.original > 0 ? (
                    <>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Original estimate:{" "}
                        <span className={quoteOffer.percent ? "line-through" : ""}>
                          {quoteMoney(quoteOffer.original)}
                        </span>
                      </p>
                      <p className="mt-1 text-2xl font-bold text-steel">
                        {quoteMoney(quoteOffer.total)}
                      </p>
                      {quoteOffer.percent > 0 && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Includes one 10% seasonal saving, subject to quotation and booking
                          confirmation.
                        </p>
                      )}
                    </>
                  ) : (
                    quote.display && (
                      <p className="mt-1 text-2xl font-bold text-steel">{quote.display}</p>
                    )
                  )}
                  {quote.items && (
                    <p className="mt-2 text-sm text-muted-foreground">{quote.items}</p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    This estimate is shared with your inquiry for reference only. We confirm the
                    final scope and price in your quotation.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    <Link
                      to="/pricing"
                      search={
                        quote.service_key
                          ? {
                              service: quote.service_key,
                              ...(quote.currency ? { currency: quote.currency } : {}),
                              ...(quote.selection ? { selection: quote.selection } : {}),
                            }
                          : {}
                      }
                      className="font-semibold text-steel hover:text-foreground"
                    >
                      Change selections
                    </Link>
                    <button
                      type="button"
                      className="font-semibold text-muted-foreground hover:text-foreground"
                      onClick={() => setQuote(null)}
                    >
                      Remove estimate
                    </button>
                  </div>
                </div>
              )}

              <p className="text-sm text-muted-foreground sm:col-span-2">
                Only fields marked * are required—you can leave unknown shoot dates, locations, or
                budget open and we will scope them with you.
              </p>

              <Field name="name" error={errors["name"]} label="Your name *">
                <input name="name" className={field} autoComplete="name" />
              </Field>
              <Field name="email" error={errors["email"]} label="Email address *">
                <input name="email" type="email" className={field} autoComplete="email" />
              </Field>

              <Field
                name="project_name"
                error={errors["project_name"]}
                label={
                  mode === "partner"
                    ? "Label, management or agency name"
                    : mode === "editing"
                      ? "Artist, creator or channel name"
                      : "Artist or project name"
                }
              >
                <input
                  name="project_name"
                  className={field}
                  placeholder={mode === "partner" ? "e.g. Horizon Music Group" : "e.g. Artist name"}
                />
              </Field>

              <Field name="service" error={errors["service"]} label="Service required *">
                <select
                  name="service"
                  className={field}
                  value={selectedService || presetService}
                  onChange={(e) => setSelectedService(e.target.value)}
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  {SERVICES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>

              <Field name="project_type" label="Project type">
                <select
                  name="project_type"
                  className={field}
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field name="project_location" label="Project location (city and country)">
                <input
                  name="project_location"
                  className={field}
                  placeholder="e.g. Lagos, Nigeria · London, UK · Atlanta, USA"
                />
              </Field>

              {(mode === "filming" ||
                mode === "partner" ||
                /production|promotional|other/i.test(projectType)) && (
                <>
                  <Field name="has_filming_crew" label="Do you already have a filming crew?">
                    <select name="has_filming_crew" className={field} defaultValue="">
                      <option value="">Select an option (optional)</option>
                      <option>No — need local production partners</option>
                      <option>Yes — crew is already arranged</option>
                      <option>Not sure yet — open to recommendation</option>
                    </select>
                  </Field>
                  <Field
                    name="needs_local_coordination"
                    label="Do you need 74 STUDIO to coordinate local production?"
                  >
                    <select name="needs_local_coordination" className={field} defaultValue="">
                      <option value="">Select an option (optional)</option>
                      <option>Yes — coordinate vetted local crew &amp; direction</option>
                      <option>No — editing, animation or remote creative only</option>
                      <option>Open to studio recommendation</option>
                    </select>
                  </Field>
                </>
              )}

              <div className="sm:col-span-2">
                <Field name="expected_deliverables" label="Expected deliverables">
                  <input
                    name="expected_deliverables"
                    className={field}
                    placeholder="e.g. Full 16:9 4K music video, 3 vertical Reels teasers, cover artwork"
                  />
                </Field>
              </div>

              {mode === "filming" && (
                <>
                  <Field name="song_title" label="Song title">
                    <input
                      name="song_title"
                      className={field}
                      placeholder="Track name (optional)"
                    />
                  </Field>
                  <Field name="music_genre" label="Music genre">
                    <input
                      name="music_genre"
                      className={field}
                      placeholder="e.g. Hip-Hop, R&B, Afrobeats, Rock, Pop"
                    />
                  </Field>
                  <Field name="runtime" error={errors["runtime"]} label="Song length">
                    <input name="runtime" placeholder="e.g. 3:15 (optional)" className={field} />
                  </Field>
                  <Field
                    name="deadline"
                    error={errors["deadline"]}
                    label="Preferred production date"
                  >
                    <input name="deadline" type="date" className={field} />
                  </Field>
                  <Field name="video_type" label="Visual production approach">
                    <select name="video_type" className={field} defaultValue="">
                      <option value="">Not decided yet / open to recommendation</option>
                      <option>On-location artist performance shoot</option>
                      <option>Narrative / cinematic music video production</option>
                      <option>Hybrid shoot + VFX / animation</option>
                      <option>2D or 3D animated music video</option>
                      <option>AI-assisted conceptual music video</option>
                      <option>Music video editing + grading from my footage</option>
                    </select>
                  </Field>
                  <Field name="concept_status" label="Do you already have a concept?">
                    <select name="concept_status" className={field} defaultValue="">
                      <option value="">Select status (optional)</option>
                      <option>Yes — I have a locked concept or treatment</option>
                      <option>Rough idea — needs development</option>
                      <option>No — starting from the song and vibe</option>
                    </select>
                  </Field>
                  <Field name="creative_direction_needed" label="Is creative direction required?">
                    <select name="creative_direction_needed" className={field} defaultValue="">
                      <option value="">Select preference (optional)</option>
                      <option>Yes — full concept, moodboard &amp; shot planning</option>
                      <option>Collaborative direction with artist input</option>
                      <option>No — executing our supplied treatment</option>
                    </select>
                  </Field>
                  <div className="sm:col-span-2">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
                      Additional promotional deliverables
                    </p>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {FILMING_PROMO_ADDONS.map((addon) => {
                        const checked = promoAddons.includes(addon);
                        return (
                          <button
                            key={addon}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleSelection(addon, promoAddons, setPromoAddons)}
                            className={`rounded-md border px-3.5 py-2.5 text-left text-sm transition ${
                              checked
                                ? "border-steel bg-steel-soft text-foreground"
                                : "border-input bg-background text-muted-foreground hover:border-foreground/40"
                            }`}
                          >
                            {checked ? "✓ " : "+ "}
                            {addon}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {mode === "partner" && (
                <>
                  <Field name="partner_role" label="Your role">
                    <input
                      name="partner_role"
                      className={field}
                      placeholder="e.g. Artist Manager, A&R, Agency Producer"
                    />
                  </Field>
                  <Field
                    name="video_count"
                    error={errors["video_count"]}
                    label="Number of artists or projects"
                  >
                    <input
                      name="video_count"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="e.g. 3"
                      className={field}
                    />
                  </Field>
                  <Field name="arrangement" label="Partnership cadence">
                    <select
                      name="arrangement"
                      className={field}
                      defaultValue="Campaign-by-campaign"
                    >
                      <option>Campaign-by-campaign</option>
                      <option>Multi-single release rollout</option>
                      <option>Monthly recurring production support</option>
                    </select>
                  </Field>
                  <Field
                    name="deadline"
                    error={errors["deadline"]}
                    label="Preferred production date"
                  >
                    <input name="deadline" type="date" className={field} />
                  </Field>
                  <Field name="nda_required" label="Confidentiality / NDA workflow">
                    <select
                      name="nda_required"
                      className={field}
                      defaultValue="Standard studio NDA"
                    >
                      <option>Standard studio NDA</option>
                      <option>Mutual label / agency NDA prior to file transfer</option>
                    </select>
                  </Field>
                  <Field
                    name="profile_url"
                    error={errors["profile_url"]}
                    label="Company / roster URL"
                  >
                    <input name="profile_url" className={field} placeholder="https://" />
                  </Field>
                  <div className="sm:col-span-2">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
                      Deliverables &amp; formats needed
                    </p>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {PARTNER_DELIVERABLES.map((item) => {
                        const checked = partnerDeliverables.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              toggleSelection(item, partnerDeliverables, setPartnerDeliverables)
                            }
                            className={`rounded-md border px-3.5 py-2.5 text-left text-sm transition ${
                              checked
                                ? "border-steel bg-steel-soft text-foreground"
                                : "border-input bg-background text-muted-foreground hover:border-foreground/40"
                            }`}
                          >
                            {checked ? "✓ " : "+ "}
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {mode === "editing" && (
                <>
                  <Field name="platform" error={errors["platform"]} label="Platform">
                    <select name="platform" className={field}>
                      <option value="">Select a platform</option>
                      {[
                        "YouTube",
                        "Instagram",
                        "TikTok",
                        "Twitch",
                        "Kick",
                        "Podcast",
                        "Facebook",
                        "Other",
                      ].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </Field>
                  <Field name="content_type" error={errors["content_type"]} label="Content type">
                    <input
                      key={editingDefaults["content_type"] ?? "content"}
                      name="content_type"
                      className={field}
                      defaultValue={editingDefaults["content_type"] ?? ""}
                      placeholder="e.g. Performance cut, YouTube episode, promo"
                    />
                  </Field>
                  <Field
                    name="final_duration"
                    error={errors["final_duration"]}
                    label="Final video duration (minutes)"
                  >
                    <input
                      key={editingDefaults["final_duration"] ?? search.final_duration ?? "final"}
                      name="final_duration"
                      className={field}
                      defaultValue={
                        editingDefaults["final_duration"] ?? search.final_duration ?? ""
                      }
                      placeholder="e.g. 2.5"
                    />
                  </Field>
                  <Field
                    name="raw_footage_duration"
                    error={errors["raw_footage_duration"]}
                    label="Raw footage duration (minutes)"
                  >
                    <input
                      key={editingDefaults["raw_footage_duration"] ?? "raw"}
                      name="raw_footage_duration"
                      className={field}
                      defaultValue={editingDefaults["raw_footage_duration"] ?? ""}
                      placeholder="e.g. 45"
                    />
                  </Field>
                  <Field
                    name="video_count"
                    error={errors["video_count"]}
                    label="Number of videos required"
                  >
                    <input
                      key={editingDefaults["video_count"] ?? "count"}
                      name="video_count"
                      type="number"
                      min={1}
                      step={1}
                      className={field}
                      defaultValue={editingDefaults["video_count"] ?? ""}
                    />
                  </Field>
                  <Field
                    name="arrangement"
                    error={errors["arrangement"]}
                    label="One-time or recurring editing"
                  >
                    <select
                      key={editingDefaults["arrangement"] ?? "arrangement"}
                      name="arrangement"
                      className={field}
                      defaultValue={editingDefaults["arrangement"] ?? "One-time"}
                    >
                      <option>One-time</option>
                      <option>Monthly</option>
                      <option>Other recurring arrangement</option>
                    </select>
                  </Field>
                  <Field
                    name="profile_url"
                    error={errors["profile_url"]}
                    label="Channel / profile URL"
                  >
                    <input name="profile_url" className={field} placeholder="https://" />
                  </Field>
                  <Field name="deadline" error={errors["deadline"]} label="Project deadline">
                    <input
                      key={editingDefaults["deadline"] ?? "deadline"}
                      name="deadline"
                      type="date"
                      className={field}
                      defaultValue={editingDefaults["deadline"] ?? ""}
                    />
                  </Field>
                </>
              )}

              {mode === "artwork" && (
                <>
                  <Field name="deadline" error={errors["deadline"]} label="Target release date">
                    <input name="deadline" type="date" className={field} />
                  </Field>
                  <Field
                    name="runtime"
                    error={errors["runtime"]}
                    label="Track length (if visualizer/lyric)"
                  >
                    <input name="runtime" placeholder="e.g. 3:10 (optional)" className={field} />
                  </Field>
                </>
              )}

              <div className="sm:col-span-2">
                <Field name="budget" error={errors["budget"]} label="Estimated budget">
                  <input
                    name="budget"
                    placeholder="e.g. $1,500, under $500, or open to studio quote"
                    className={field}
                  />
                </Field>
                <p className="mt-2 text-xs text-muted-foreground">
                  Physical filming availability depends on location, project requirements, and
                  confirmed local production arrangements. Local production costs, crew, and travel
                  arrangements are assessed separately where applicable.
                </p>
              </div>

              {(mode === "partner" || mode === "filming") && (
                <div className="rounded-md border border-border bg-background/80 p-4 sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-foreground">
                      <input
                        type="checkbox"
                        checked={wantsDiscoveryCall}
                        onChange={(e) => setWantsDiscoveryCall(e.target.checked)}
                        className="h-4 w-4 accent-steel"
                      />
                      <CalendarCheck className="h-4 w-4 text-steel" aria-hidden="true" />
                      <span>Book a 15-minute creative discovery call alongside this brief</span>
                    </label>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      Optional · Founder call
                    </span>
                  </div>
                  {wantsDiscoveryCall && (
                    <div className="mt-4 grid gap-4 border-t border-border/80 pt-4 sm:grid-cols-2">
                      <Field name="call_window" label="Preferred day, time & timezone">
                        <input
                          name="call_window"
                          className={field}
                          placeholder="e.g. Tue/Thu 2pm–5pm EST"
                        />
                      </Field>
                      <Field name="call_channel" label="Preferred call platform">
                        <select name="call_channel" className={field} defaultValue="Google Meet">
                          <option>Google Meet</option>
                          <option>Zoom</option>
                          <option>Discord</option>
                          <option>Phone / WhatsApp</option>
                        </select>
                      </Field>
                    </div>
                  )}
                </div>
              )}

              {(mode === "filming" ||
                mode === "artwork" ||
                mode === "partner" ||
                isMusicService(selectedService)) && (
                <div className="space-y-4 sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-steel/40 bg-background/80 px-4 py-3">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={requireMutualNda}
                        onChange={(e) => setRequireMutualNda(e.target.checked)}
                        className="h-4 w-4 accent-steel"
                      />
                      <ShieldCheck className="h-4 w-4 shrink-0 text-steel" aria-hidden="true" />
                      <span>
                        <strong>NDA-Ready before sharing unreleased masters:</strong> Require signed
                        Mutual NDA prior to file transfer
                      </span>
                    </label>
                    <a
                      href="/74-studio-mutual-nda.pdf"
                      download="74-studio-mutual-nda.pdf"
                      className="link-steel inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]"
                    >
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      Mutual NDA (PDF)
                    </a>
                  </div>

                  {(mode === "filming" ||
                    mode === "artwork" ||
                    isMusicService(selectedService)) && (
                    <Field
                      name="music_link"
                      error={errors["music_link"]}
                      label="Song / private demo link (Spotify, Drive, Dropbox, SoundCloud)"
                    >
                      <input name="music_link" placeholder="https://" className={field} />
                    </Field>
                  )}
                </div>
              )}

              <div className="sm:col-span-2">
                <Field
                  name="references_text"
                  error={errors["references_text"]}
                  label="Visual reference links & inspiration"
                >
                  <textarea
                    name="references_text"
                    rows={3}
                    placeholder="Paste YouTube, Vimeo, Pinterest, or moodboard links (optional)"
                    className={field}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field
                  name="description"
                  error={errors["description"]}
                  label="Additional project details *"
                >
                  <textarea
                    name="description"
                    rows={5}
                    placeholder={
                      mode === "filming"
                        ? "Share the mood, performance setting, narrative idea, or what you already have ready—partial details are totally fine."
                        : mode === "partner"
                          ? "Outline artist count, upcoming release schedule, required deliverables, and approval preferences."
                          : "Tell us about your release, visual direction, and deliverables."
                    }
                    className={field}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  disabled={busy}
                  className="btn-chrome h-auto whitespace-normal disabled:opacity-60"
                >
                  {busy
                    ? "Sending…"
                    : mode === "filming"
                      ? "Request a production quote"
                      : mode === "partner"
                        ? "Send partner inquiry"
                        : selectedService === EDITING_SERVICE
                          ? "Request an Editing Quote"
                          : "Request a quote"}
                </Button>
              </div>
            </form>
          )}
        </div>
        <aside className="min-w-0 space-y-8 lg:pt-4">
          <div>
            <p className="eyebrow">Email</p>
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="mt-2 block break-all font-display text-lg font-semibold text-steel hover:text-foreground"
            >
              {STUDIO_EMAIL}
            </a>
          </div>
          <div>
            <p className="eyebrow">Location-Based Production</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Need an on-location shoot? Subject to location, project requirements, and confirmed
              local arrangements, 74 STUDIO coordinates vetted local directors and cinematographers
              while managing creative direction and post-production directly.
            </p>
          </div>
          <div>
            <p className="eyebrow">Label, Agency &amp; Legal Docs</p>
            <div className="mt-3 space-y-2.5">
              <a
                href="/74-studio-label-capabilities-deck.pdf"
                download="74-studio-label-capabilities-deck.pdf"
                className="flex items-center gap-2 text-sm font-semibold text-steel transition hover:text-foreground"
              >
                <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                Label Capabilities Deck (PDF)
              </a>
              <a
                href="/74-studio-agency-capabilities-deck.pdf"
                download="74-studio-agency-capabilities-deck.pdf"
                className="flex items-center gap-2 text-sm font-semibold text-steel transition hover:text-foreground"
              >
                <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                Agency Production Capabilities Deck (PDF)
              </a>
              <a
                href="/74-studio-mutual-nda.pdf"
                download="74-studio-mutual-nda.pdf"
                className="flex items-center gap-2 text-sm font-semibold text-steel transition hover:text-foreground"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                Standard Mutual NDA (PDF)
              </a>
            </div>
          </div>
          <div>
            <p className="eyebrow">Find us</p>
            <ul className="mt-3 space-y-2">
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-display font-semibold uppercase text-foreground/85 transition hover:text-steel"
                  >
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}

function Field({
  label,
  children,
  error,
}: {
  name: string;
  label: string;
  children: React.ReactNode;
  error?: string | undefined;
}) {
  return (
    <label className="block">
      <span className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">
        {label}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-sm font-medium text-destructive">
          {error}
        </span>
      )}
    </label>
  );
}
