import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, Download, ExternalLink, Mail, Play, Share2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ProjectLightboxModal } from "@/components/ProjectGrid";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import {
  PROJECTS,
  SHOWREEL_TRACKS,
  STUDIO_SHOWREEL,
  embedUrl,
  thumbUrl,
  type Project,
} from "@/lib/portfolio";
import { pageHead, SITE_URL } from "@/lib/site";

const SHOWREEL_CANONICAL = `${SITE_URL}/showreel`;
const SHARE_MESSAGE =
  "Watch the 74 STUDIO 60s Music Video Showreel — Gig Kimi, Kinetic Cadence, Silver Horizon, Midnight Static & Velvet Skyline.";

export const Route = createFileRoute("/showreel")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "60s Music Video & Visual Showreel | 74 Studio",
      "Watch 74 Studio's 60-second music-only showreel featuring Gig Kimi, Kinetic Cadence, Silver Horizon, Midnight Static, and Velvet Skyline.",
      "/showreel",
      "website",
      {
        image: "/portfolio-thumbs/studio-showreel-60s.jpg",
        imageAlt: "74 STUDIO — 60s Music Video Showreel",
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "60s Music Video & Visual Showreel | 74 Studio",
            url: SHOWREEL_CANONICAL,
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": `${SITE_URL}/#organization` },
            description:
              "60-second music-only showreel featuring 2D animation, lyric visuals, 3D animation, and live-action music videos produced by 74 STUDIO.",
          },
          {
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: STUDIO_SHOWREEL.title,
            description: STUDIO_SHOWREEL.blurb,
            thumbnailUrl: [`${SITE_URL}/portfolio-thumbs/studio-showreel-60s.jpg`],
            contentUrl: `${SITE_URL}/portfolio-videos/studio-showreel-60s.mp4`,
            embedUrl: SHOWREEL_CANONICAL,
            duration: "PT1M0S",
            uploadDate: "2026-12-14",
            publisher: { "@id": `${SITE_URL}/#organization` },
          },
        ],
      },
    ),
  component: ShowreelPage,
});

function ShowreelPage() {
  const [copied, setCopied] = useState(false);
  const [activeTrack, setActiveTrack] = useState<Project | null>(null);

  const chapterItems = useMemo(
    () =>
      SHOWREEL_TRACKS.map((track) => ({
        ...track,
        project: PROJECTS.find((p) => p.videoId === track.videoId) ?? null,
      })),
    [],
  );

  const shareUrl =
    typeof window !== "undefined" && window.location.origin.includes("74-studio.com")
      ? `${window.location.origin}/showreel`
      : SHOWREEL_CANONICAL;

  async function copyShowreelLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Showreel link copied! Ready to share anywhere.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy automatically. Please copy the URL from your browser.");
    }
  }

  async function triggerNativeShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: STUDIO_SHOWREEL.title,
          text: SHARE_MESSAGE,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    await copyShowreelLink();
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(SHARE_MESSAGE);
  const encodedCombo = encodeURIComponent(`${SHARE_MESSAGE} ${shareUrl}`);

  return (
    <>
      <PageHero
        eyebrow="Music-Only Showreel · 01:00"
        title={
          <>
            60 seconds of <span className="text-gold-shine">music visuals.</span>
          </>
        }
      >
        Built specifically for A&amp;Rs, artist managers, and social sharing—spanning 2D animation,
        kinetic lyric direction, 3D world-building, and live-action performance filming.
      </PageHero>

      <section className="studio-frame pb-20">
        <div className="overflow-hidden rounded-lg border border-steel/45 bg-card shadow-card">
          <div className="aspect-video w-full bg-black">
            <video
              src={embedUrl(STUDIO_SHOWREEL)}
              poster={thumbUrl(STUDIO_SHOWREEL)}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full bg-black object-contain"
            />
          </div>

          <div className="border-t border-border p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-steel">
                  Shareable Music Showreel · 1280×720 Master · 60s
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                  {STUDIO_SHOWREEL.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {STUDIO_SHOWREEL.blurb}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={copyShowreelLink} className="btn-chrome">
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  {copied ? "Link Copied" : "Copy Share Link"}
                </button>
                <button type="button" onClick={triggerNativeShare} className="btn-line">
                  <Share2 className="h-4 w-4 text-steel" aria-hidden="true" />
                  Share
                </button>
                <a
                  href="/portfolio-videos/studio-showreel-60s.mp4"
                  download="74-studio-60s-music-showreel.mp4"
                  className="btn-line"
                >
                  <Download className="h-4 w-4 text-steel" aria-hidden="true" />
                  Download MP4
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/80 pt-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Share directly to social:
              </span>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground/85 transition hover:border-steel hover:text-steel"
              >
                X / Twitter
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={`https://wa.me/?text=${encodedCombo}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground/85 transition hover:border-steel hover:text-steel"
              >
                WhatsApp
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground/85 transition hover:border-steel hover:text-steel"
              >
                LinkedIn
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent("74 STUDIO — 60s Music Video Showreel")}&body=${encodedCombo}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-foreground/85 transition hover:border-steel hover:text-steel"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                Email Link
              </a>
              <span className="ml-auto hidden font-mono text-xs text-muted-foreground sm:inline">
                {shareUrl}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full border-t border-border bg-card">
        <div className="studio-frame py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Featured Chapters (01–05)</p>
              <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl">
                <span className="text-chrome">Every track inside the reel</span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Each segment runs for 12 seconds in the showreel. Select any release below to watch
              the full standalone cut.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {chapterItems.map((item, idx) => (
              <article
                key={item.videoId}
                className="group flex flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card transition hover:border-steel/65"
              >
                {item.project ? (
                  <button
                    type="button"
                    onClick={() => setActiveTrack(item.project)}
                    aria-label={`Play full video: ${item.title}`}
                    className="relative aspect-video w-full overflow-hidden bg-muted text-left"
                  >
                    <img
                      src={thumbUrl(item.project)}
                      alt={`${item.title} (${item.discipline})`}
                      width={480}
                      height={270}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-background/20 transition group-hover:bg-transparent">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-foreground/30 bg-background/90 text-foreground transition group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground">
                        <Play className="h-4 w-4 fill-current" />
                      </span>
                    </span>
                    <span className="absolute left-3 top-3 rounded-sm border border-foreground/20 bg-background/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-steel">
                      0{idx + 1} · {item.timestamp}
                    </span>
                  </button>
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                    {item.discipline}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold uppercase text-foreground">
                    {item.title}
                  </h3>
                  {item.project?.blurb && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {item.project.blurb}
                    </p>
                  )}
                </div>
              </article>
            ))}

            <article className="flex flex-col justify-between rounded-lg border border-steel/45 bg-background p-6 shadow-card">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  100% Craft-Classified
                </p>
                <h3 className="mt-3 font-display text-xl font-bold uppercase text-foreground">
                  Live-action, 3D, 2D &amp; lyric production
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  Zero UGC filler—every cut in this reel reflects real music video craft across live
                  performance shoots, 3D environments, 2D animation, and kinetic lyric direction.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/music-videos" className="btn-chrome">
                  Explore music videos
                </Link>
                <Link to="/portfolio" className="btn-line">
                  Full portfolio
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <ClosingCta title="Ready to produce your next visual?" cta="Request a quote" />

      <ProjectLightboxModal project={activeTrack} onClose={() => setActiveTrack(null)} />
    </>
  );
}
