import { Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  CheckCircle2,
  FileDown,
  Layers,
  Radio,
  ShieldCheck,
  Video,
} from "lucide-react";

const REMOTE_FILMING_PROTOCOL = [
  {
    step: "01 · Local DP & Crew Vetting",
    title: "Vetted camera & grip in your city",
    detail:
      "We vet local directors of photography and camera operators against your visual treatment—confirming cinema camera packages, lighting grip, and shoot reels in the artist's preferred location.",
  },
  {
    step: "02 · Treatments & Call Sheets",
    title: "Locked pre-production pack",
    detail:
      "Before cameras roll, artists and management sign off on the creative treatment, shot list, location plan, wardrobe notes, and shoot-day call sheet.",
  },
  {
    step: "03 · Live Remote Video-Village",
    title: "Real-time director supervision",
    detail:
      "John Peter directs key performance and narrative setups remotely via live monitor feed—reviewing framing, lighting ratios, and lip-sync takes on set in real time.",
  },
  {
    step: "04 · Centralized QC & Post",
    title: "Direct ingest to 74 STUDIO finishing",
    detail:
      "Camera originals transfer directly to 74 STUDIO for offline editorial, cinema colour grading, VFX polish, loudness verification, and final label delivery.",
  },
] as const;

const DELIVERY_SPECS = [
  {
    label: "Flagship 16:9 Master Cut",
    spec: "4K UHD (3840×2160) & 1080p H.264 MP4 + ProRes 422 LT option",
  },
  {
    label: "Clean & TV-Track Alternates",
    spec: "Radio-clean lyrics edit + instrumental / performance-track sync version on request",
  },
  {
    label: "9:16 Vertical Promo Pack",
    spec: "1080×1920 vertical cut-downs for TikTok, Instagram Reels & YouTube Shorts",
  },
  {
    label: "Spotify Canvas Loop",
    spec: "Seamless 8-second 9:16 MP4 loop sized under streaming file specs",
  },
  {
    label: "DSP & Press Frame Stills",
    spec: "Graded 4K frame pulls ready for YouTube thumbnails, press kits & pre-save links",
  },
  {
    label: "Audio Loudness Compliance",
    spec: "Broadcast & DSP-safe loudness normalized around -14 LUFS / -1 dBTP true peak",
  },
] as const;

const ONE_SHOOT_DAY_ASSETS = [
  "1 Flagship 16:9 Official Music Video",
  "4–6 Vertical 9:16 Teasers & Hook Cut-Downs",
  "Behind-the-Scenes Clips Captured Between Setups",
  "8-Second Spotify Canvas Loop + YouTube Cover Stills",
] as const;

export function RemoteFilmingAssuranceSection() {
  return (
    <section
      id="remote-filming-qc"
      className="cv-auto w-full scroll-mt-24 border-t border-border bg-card"
      aria-label="Remote filming execution and crew vetting"
    >
      <div className="studio-frame py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Radio className="h-4 w-4" aria-hidden="true" />
              Remote Filming Execution &amp; QC
            </p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              <span className="text-chrome">Director control in any city</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Shoot where the artist already lives or tours without flying in an oversized agency
            crew. 74 STUDIO coordinates local camera professionals under strict director
            supervision.
          </p>
        </div>

        <ol className="mt-10 grid divide-y divide-border rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {REMOTE_FILMING_PROTOCOL.map((item) => (
            <li key={item.step} className="p-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                {item.step}
              </p>
              <h3 className="mt-2 font-display text-lg font-bold uppercase text-foreground">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function LabelDeliverySpecsSection() {
  return (
    <section
      id="delivery-specs"
      className="cv-auto w-full scroll-mt-24 border-t border-border bg-background"
      aria-label="Label delivery specifications, shoot efficiency, and rights compliance"
    >
      <div className="studio-frame py-20 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
          <div className="rounded-lg border border-border bg-card p-7 shadow-card sm:p-8">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
              <Video className="h-4 w-4" aria-hidden="true" />
              Label Delivery Spec Sheet
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase text-foreground sm:text-4xl">
              Marketing-ready masters from one handoff
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Every flagship production or release suite is delivered organized for DSP pitching,
              YouTube Premiere, and paid/organic social rollout—never as one unformatted file.
            </p>

            <dl className="mt-6 divide-y divide-border/80 border-t border-border/80">
              {DELIVERY_SPECS.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 py-3.5 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4"
                >
                  <dt className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.08em] text-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-steel" aria-hidden="true" />
                    {item.label}
                  </dt>
                  <dd className="font-mono text-xs leading-relaxed text-muted-foreground">
                    {item.spec}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-6">
            <article className="rounded-lg border border-steel/45 bg-card p-7 shadow-card">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Campaign Efficiency
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-foreground">
                1 Shoot Day → Multi-Asset Rollout
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Instead of booking separate video shoots, social teaser sessions, and Spotify Canvas
                days, our shot lists capture every release deliverable from one coordinated shoot:
              </p>
              <ul className="mt-5 space-y-2 border-t border-border/80 pt-4 text-sm text-foreground/90">
                {ONE_SHOOT_DAY_ASSETS.map((asset) => (
                  <li key={asset}>— {asset}</li>
                ))}
              </ul>
            </article>

            <article className="rounded-lg border border-border bg-card p-7 shadow-card">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Rights &amp; Legal Clearance
              </p>
              <h3 className="mt-3 font-display text-xl font-bold uppercase text-foreground">
                100% Human-Crafted vs. Explicit AI Labeling
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                All album/single cover artwork and live-action music video shoots are{" "}
                <strong className="text-foreground">100% human-crafted</strong> with zero generative
                AI—and unreleased stems are never trained on external AI models. Optional
                AI-assisted visual formats are clearly labeled and strictly opt-in for label
                compliance teams.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExecutiveResourcesBar({
  audience = "label",
}: {
  audience?: "label" | "agency";
} = {}) {
  const isAgency = audience === "agency";
  const deckHref = isAgency
    ? "/74-studio-agency-capabilities-deck.pdf"
    : "/74-studio-label-capabilities-deck.pdf";
  const deckFilename = isAgency
    ? "74-studio-agency-capabilities-deck.pdf"
    : "74-studio-label-capabilities-deck.pdf";

  return (
    <section
      className="cv-auto w-full border-t border-border bg-card/85"
      aria-label={
        isAgency
          ? "Executive agency resources and call booking"
          : "Executive label resources and call booking"
      }
    >
      <div className="studio-frame py-14">
        <div className="grid gap-5 lg:grid-cols-3">
          <article className="flex flex-col justify-between rounded-lg border border-border bg-background p-6 shadow-card">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                Internal Sign-Off · PDF
              </p>
              <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                {isAgency ? "Agency Production Capabilities Deck" : "Label Capabilities Deck"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {isAgency
                  ? "Shareable 1-page summary covering white-label editing, external overflow, short-form packs, visualizers, handoff specs, QC, NDA, and retainer scopes."
                  : "Shareable 1-page summary covering showreel links, remote filming QC, delivery specs, benchmarks, and conditional turnaround SLAs for team sign-off."}
              </p>
            </div>
            <a
              href={deckHref}
              download={deckFilename}
              className="btn-line mt-5 w-full justify-center"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {isAgency
                ? "Download Agency Capabilities Deck (PDF)"
                : "Download Capabilities Deck (PDF)"}
            </a>
          </article>

          <article className="flex flex-col justify-between rounded-lg border border-border bg-background p-6 shadow-card">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                Pre-Release Protection · NDA Ready
              </p>
              <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                Standard Mutual NDA
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Ready ahead of sharing unreleased tracks, vocal stems, cover art drafts, or filming
                dailies—download immediately or request countersignature.
              </p>
            </div>
            <a
              href="/74-studio-mutual-nda.pdf"
              download="74-studio-mutual-nda.pdf"
              className="btn-line mt-5 w-full justify-center"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Download Mutual NDA (PDF)
            </a>
          </article>

          <article className="flex flex-col justify-between rounded-lg border border-steel/55 bg-background p-6 shadow-card">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                Direct A&amp;R &amp; Manager Access
              </p>
              <h3 className="mt-2 font-display text-xl font-bold uppercase text-foreground">
                15-Minute Creative Discovery Call
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Lock a fast 15-minute alignment call with Founder &amp; Creative Director John Peter
                to review artist schedules, filming cities, and campaign deliverables.
              </p>
            </div>
            <Link
              to="/contact"
              search={{ mode: "partner", call: "15min" }}
              className="btn-chrome mt-5 w-full justify-center"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              Book 15-Min Discovery Call
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
