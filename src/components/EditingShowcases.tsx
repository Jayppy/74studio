import { useEffect, useRef, useState } from "react";
import { Film, Captions, AudioLines, Music2, Clapperboard, Play } from "lucide-react";
import { EDITING_SHOWCASES } from "@/lib/editing-content";
import { PROJECTS, embedUrl, type Project } from "@/lib/portfolio";
import { ProjectLightboxModal } from "@/components/ProjectGrid";
import { playStudioHover } from "@/lib/studio-audio";
import music from "@/assets/nothing-last-forever-thumb.jpg";

const HOVER_VIDEO_DELAY_MS = 180;

const icons = [Film, Captions, AudioLines, Music2, Clapperboard];
const THUMBS = [
  "/portfolio-thumbs/tech-space-explainer.jpg",
  "/portfolio-thumbs/footwear-lookbook-reel.jpg",
  "/portfolio-thumbs/two-host-studio-discussion.jpg",
  music,
  "/portfolio-thumbs/fragrance-launch-spot.jpg",
];
const SHOWCASE_VIDEO_IDS = [
  "tech-space-explainer",
  "footwear-lookbook-reel",
  "two-host-studio-discussion",
  "1XGjGPO92HIOL_bnPKGRCrip3kq2-ElmD",
  "fragrance-launch-spot",
] as const;

export function EditingShowcases() {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [loadedIndex, setLoadedIndex] = useState<number | null>(null);
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const schedulePreview = (index: number) => {
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      setLoadedIndex(null);
      setPreviewIndex(index);
    }, HOVER_VIDEO_DELAY_MS);
  };

  const cancelPreview = (index: number) => {
    clearHoverTimer();
    setPreviewIndex((prev) => (prev === index ? null : prev));
    setLoadedIndex((prev) => (prev === index ? null : prev));
  };

  const allowHoverVideo =
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <section className="w-full border-y border-border bg-card">
      <div className="studio-frame py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Choose your creative direction</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">One studio. Many editing styles.</span>
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Hover to preview · Click to play sample
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EDITING_SHOWCASES.map((s, i) => {
            const Icon = icons[i] ?? Film;
            const videoId = SHOWCASE_VIDEO_IDS[i] ?? "tech-space-explainer";
            const matchedProject = PROJECTS.find((p) => p.videoId === videoId) ?? {
              id: `showcase-${videoId}`,
              title: s.title,
              client: "74 STUDIO",
              category: "Editing" as const,
              source: "local" as const,
              videoId,
              blurb: s.techniques,
              techniques: s.techniques,
              format: s.format,
            };
            const showLivePreview = allowHoverVideo && previewIndex === i;
            const isVideoLoaded = showLivePreview && loadedIndex === i;

            return (
              <article
                key={s.title}
                onMouseEnter={() => {
                  playStudioHover();
                  if (allowHoverVideo) schedulePreview(i);
                }}
                onMouseLeave={() => cancelPreview(i)}
                className={`group editing-showcase editing-${s.theme} overflow-hidden rounded-lg border border-border bg-background/95 shadow-card transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-steel/70`}
              >
                <button
                  type="button"
                  onClick={() => setOpenProject(matchedProject)}
                  onFocus={() => {
                    if (allowHoverVideo) schedulePreview(i);
                  }}
                  onBlur={() => cancelPreview(i)}
                  aria-label={`Play ${s.title} sample`}
                  className="relative block aspect-video w-full overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
                >
                  <img
                    src={THUMBS[i] ?? music}
                    alt={`${s.title} visual direction`}
                    width={480}
                    height={270}
                    className={`h-full w-full object-cover transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
                      i === 1 ? "object-[50%_22%]" : ""
                    }`}
                    loading="lazy"
                    decoding="async"
                  />
                  {showLivePreview && (
                    <video
                      src={embedUrl(matchedProject)}
                      muted
                      autoPlay
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      onLoadedData={() => setLoadedIndex(i)}
                      className={`pointer-events-none absolute inset-0 z-[2] h-full w-full object-cover transition-opacity duration-300 ease-out ${
                        i === 1 ? "object-[50%_22%]" : ""
                      } ${isVideoLoaded ? "opacity-100" : "opacity-0"}`}
                    />
                  )}
                  <div className="editing-showcase-shade absolute inset-0 z-[3] transition-opacity duration-300 group-hover:opacity-80" />
                  <span
                    className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border border-foreground/35 bg-background/85 text-foreground backdrop-blur-sm transition-[transform,opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground ${
                        isVideoLoaded ? "opacity-0 group-hover:opacity-95" : "opacity-90"
                      }`}
                    >
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between gap-3 p-4">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 text-showcase" aria-hidden="true" />
                      <p className="font-display text-lg font-bold uppercase text-foreground">
                        {s.style}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-steel opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {isVideoLoaded ? "Previewing" : "Play cut"}
                    </span>
                  </div>
                </button>
                <div className="p-5">
                  <p className="eyebrow text-showcase">{s.category}</p>
                  <h3 className="mt-2 text-xl font-semibold">
                    <button
                      type="button"
                      onClick={() => setOpenProject(matchedProject)}
                      className="text-left transition-colors duration-200 hover:text-steel"
                    >
                      {s.title}
                    </button>
                  </h3>
                  <p className="mt-3 text-sm font-semibold text-steel">
                    {s.format}{" "}
                    <span className="font-normal text-muted-foreground">· {s.platforms}</span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {s.techniques}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <ProjectLightboxModal project={openProject} onClose={() => setOpenProject(null)} />
    </section>
  );
}
