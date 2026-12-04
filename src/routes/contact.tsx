import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { PageHero } from "@/components/SiteChrome";
import { DiscordLink } from "@/components/DiscordButton";
import { ContactPromo, useCampaign } from "@/components/Festive";
import { seasonalEstimate } from "@/lib/campaign";
import { convert, formatMoney } from "@/lib/pricing";
import { useExchangeRates } from "@/lib/use-currency";
import { supabase } from "@/integrations/supabase/client";
import { pageHead, SERVICES, SOCIALS, STUDIO_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const out: ContactSearch = {};
    const str = (k: string, max: number) => (typeof search[k] === "string" ? String(search[k]).slice(0, max) : undefined);
    const service = str("service", 200); if (service) out.service = service;
    const serviceKey = str("service_key", 80); if (serviceKey) out.service_key = serviceKey;
    const currency = str("currency", 3); if (currency && /^[A-Z]{3}$/.test(currency)) out.currency = currency;
    const est = Number(search["estimate"]); if (Number.isFinite(est) && est >= 0) out.estimate = est;
    const display = str("display", 60); if (display) out.display = display;
    const items = str("items", 1500); if (items) out.items = items;
    const selection = str("selection", 8000); if (selection) out.selection = selection;
    const briefId = str("brief_id", 36); if (briefId && /^[0-9a-f-]{36}$/.test(briefId)) out.brief_id = briefId;
    return out;
  },
  head: () => pageHead("Contact 74 Studio | Start Your Music Video Project", "Tell 74 Studio about your music video, animation, editing or ad project and request a personalized quote.", "/contact"),
  component: Contact,
});

type ContactSearch = { service?: string; service_key?: string; currency?: string; estimate?: number; display?: string; items?: string; selection?: string; brief_id?: string };

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  project_name: z.string().trim().max(200).optional(),
  service: z.enum(SERVICES, { message: "Choose a service" }),
  deadline: z.string().trim().max(100).optional(),
  runtime: z.string().trim().max(100).optional(),
  budget: z.string().trim().max(120, "Budget must be less than 120 characters").optional(),
  music_link: z.union([z.literal(""), z.string().trim().url("Enter a full link (https://...)").max(500)]).optional(),
  references_text: z.string().trim().max(2000).optional(),
  description: z.string().trim().min(10, "Tell us a bit more (at least 10 characters)").max(5000),
});

const field = "mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-base text-foreground outline-none transition hover:border-foreground/50 focus:border-steel focus:ring-2 focus:ring-steel/30 aria-[invalid=true]:border-destructive";

function Contact() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const search = Route.useSearch();
  const [description, setDescription] = useState("");
  useEffect(() => {
    if (!search.brief_id) return;
    try { setDescription(sessionStorage.getItem(`studio-brief:${search.brief_id}`)?.slice(0, 5000) ?? ""); } catch { /* The form remains usable without browser storage. */ }
  }, [search.brief_id]);
  const [quote, setQuote] = useState(search.estimate != null || search.items ? search : null);
  const campaign = useCampaign();
  const fx = useExchangeRates();
  const quoteOffer = quote?.estimate != null ? seasonalEstimate(quote.estimate, campaign.now) : null;
  const quoteMoney = (usd: number) => { const currency = quote?.currency ?? "USD"; const rate = currency === "USD" ? 1 : fx.rates[currency]; return formatMoney(convert(usd, rate), rate == null ? "USD" : currency); };
  const presetService = (SERVICES as readonly string[]).includes(search.service ?? "") ? search.service : "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    const { error } = await supabase.from("inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      service: parsed.data.service,
      description: parsed.data.description,
      project_name: parsed.data.project_name || null,
      deadline: parsed.data.deadline || null,
      runtime: parsed.data.runtime || null,
      budget: parsed.data.budget || null,
      music_link: parsed.data.music_link || null,
      references_text: parsed.data.references_text || null,
      currency: quote?.currency ?? null,
      estimate: quote ? { service: quote.service ?? null, base_currency: "USD", base_total: quote.estimate ?? null, seasonal_percent: seasonalEstimate(quote.estimate ?? 0, Date.now()).percent, seasonal_base_total: seasonalEstimate(quote.estimate ?? 0, Date.now()).total, display_total: quote.estimate != null && quote.estimate > 0 ? quoteMoney(seasonalEstimate(quote.estimate, Date.now()).total) : quote.display ?? null, selections: quote.items ?? null, binding: false } : null,
    });
    setBusy(false);
    if (error) {
      toast.error("Something went wrong sending your inquiry. Please try again or email us directly.");
      return;
    }
    form.reset();
    setDescription("");
    if (search.brief_id) { try { sessionStorage.removeItem(`studio-brief:${search.brief_id}`); } catch { /* Optional draft cleanup. */ } }
    setQuote(null);
    setSent(true);
    toast.success("Inquiry received. We'll be in touch.");
  }


  return (
    <>
      <PageHero eyebrow="Contact" title="Tell us what you're imagining.">
        Whether you're releasing a single, planning an album, or creating promotional content, let's discuss how 74 STUDIO can bring your vision to life.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-16 px-5 pb-28 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
        <ContactPromo />
        {sent ? (
          <div className="rounded-lg border border-steel/50 bg-card p-10 shadow-card">
            <h2 className="text-3xl font-bold uppercase">Thank you.</h2>
            <p className="mt-4 text-muted-foreground">Your inquiry has been received. We review every project personally and will reply to the email you provided.</p>
            <div className="mt-8 rounded-md border border-border bg-background p-6">
              <p className="font-display text-lg font-semibold uppercase">Want a quicker response?</p>
              <p className="mt-2 text-muted-foreground">Chat with our team on Discord to talk through your project in real time.</p>
              <DiscordLink className="mt-5" />
            </div>
            <button className="btn-line mt-8" onClick={() => setSent(false)}>Send another inquiry</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="grid gap-6 rounded-lg border border-border bg-card p-6 shadow-card sm:grid-cols-2 md:p-10">
            {quote && (
              <div className="rounded-md border border-steel/50 bg-background p-5 sm:col-span-2" data-testid="estimate-summary">
                <p className="eyebrow">Your pricing estimate</p>
                {quote.service && <p className="mt-2 font-display text-lg font-semibold uppercase">{quote.service}</p>}
                {quoteOffer && quoteOffer.original > 0 ? <><p className="mt-2 text-sm text-muted-foreground">Original estimate: <span className={quoteOffer.percent ? "line-through" : ""}>{quoteMoney(quoteOffer.original)}</span></p><p className="mt-1 text-2xl font-bold text-steel">{quoteMoney(quoteOffer.total)}</p>{quoteOffer.percent > 0 && <p className="mt-2 text-xs text-muted-foreground">Includes one 10% seasonal saving, subject to quotation and booking confirmation.</p>}</> : quote.display && <p className="mt-1 text-2xl font-bold text-steel">{quote.display}</p>}
                {quote.items && <p className="mt-2 text-sm text-muted-foreground">{quote.items}</p>}
                <p className="mt-3 text-xs text-muted-foreground">This estimate is shared with your inquiry for reference only. We confirm the final scope and price in your quotation.</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <Link to="/pricing" search={quote.service_key ? { service: quote.service_key, ...(quote.currency ? { currency: quote.currency } : {}), ...(quote.selection ? { selection: quote.selection } : {}) } : {}} className="font-semibold text-steel hover:text-foreground">Change selections</Link>
                  <button type="button" className="font-semibold text-muted-foreground hover:text-foreground" onClick={() => setQuote(null)}>Remove estimate</button>
                </div>
              </div>
            )}
            <p className="text-sm text-muted-foreground sm:col-span-2">Fields marked * are required. Every inquiry gets a personal reply with a tailored quote.</p>
            <Field name="name" error={errors["name"]} label="Name *"><input name="name" className={field} autoComplete="name" /></Field>
            <Field name="email" error={errors["email"]} label="Email *"><input name="email" type="email" className={field} autoComplete="email" /></Field>
            <Field name="project_name" error={errors["project_name"]} label="Artist / Project name"><input name="project_name" className={field} /></Field>
            <Field name="service" error={errors["service"]} label="Service required *">
              <select name="service" className={field} defaultValue={presetService}>
                <option value="" disabled>Select a service</option>
                {SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field name="deadline" error={errors["deadline"]} label="Project deadline"><input name="deadline" type="date" className={field} /></Field>
            <Field name="runtime" error={errors["runtime"]} label="Desired runtime"><input name="runtime" placeholder="e.g. 3:20" className={field} /></Field>
            <div className="sm:col-span-2"><Field name="budget" error={errors["budget"]} label="Budget"><input name="budget" placeholder="e.g. $1,500, under $500, or open to offers" className={field} /></Field></div>
            <div className="sm:col-span-2"><Field name="music_link" error={errors["music_link"]} label="Music link"><input name="music_link" placeholder="https://" className={field} /></Field></div>
            <div className="sm:col-span-2"><Field name="references_text" error={errors["references_text"]} label="Creative references"><textarea name="references_text" rows={3} className={field} /></Field></div>
            <div className="sm:col-span-2"><Field name="description" error={errors["description"]} label="Project description *"><textarea name="description" rows={6} className={field} value={description} onChange={(e) => setDescription(e.target.value)} /></Field></div>
            <div className="sm:col-span-2"><button type="submit" disabled={busy} className="btn-chrome disabled:opacity-60">{busy ? "Sending…" : "Request a quote"}</button></div>
          </form>
        )}
        </div>
        <aside className="space-y-8 lg:pt-4">
          <div>
            <p className="eyebrow">Email</p>
            <a href={`mailto:${STUDIO_EMAIL}`} className="mt-2 block break-all font-display text-lg font-semibold text-steel hover:text-foreground">{STUDIO_EMAIL}</a>
          </div>
          <div>
            <p className="eyebrow">Find us</p>
            <ul className="mt-3 space-y-2">
              {SOCIALS.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer" className="font-display font-semibold uppercase text-foreground/85 transition hover:text-steel">{s.label} ↗</a></li>)}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}

function Field({ label, children, error }: { name: string; label: string; children: React.ReactNode; error?: string | undefined }) {
  return (
    <label className="block">
      <span className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-foreground">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1.5 block text-sm font-medium text-destructive">{error}</span>}
    </label>
  );
}
