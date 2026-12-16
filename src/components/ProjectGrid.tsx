import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy, Maximize2, Play, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GlobalSkeletonLoader } from "@/components/GlobalSkeletonLoader";
import {
  CATEGORY_LABELS,
  SERVICE_ROUTE,
  STUDIO_SHOWREEL,
  embedUrl,
  projectOriginBadge,
  projectRoleLabel,
  thumbUrl,
  type Project,
} from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";
import { playStudioHover } from "@/lib/studio-audio";

const HOVER_VIDEO_DELAY_MS = 180;

export function ProjectGrid({
  projects,
  columns = 3,
  initialLimit,
  pageSize = 12,
}: {
  projects: Project[];
  columns?: 2 | 3 | 4;
  initialLimit?: number;
  pageSize?: number;
}) {
  const [open, setOpen] = useState<Project | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [loadedVideoId, setLoadedVideoId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(initialLimit ?? projects.length);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const listSignature = `${projects.length}:${projects[0]?.id ?? ""}:${projects[projects.length - 1]?.id ?? ""}:${initialLimit ?? "all"}`;
  const [prevSignature, setPrevSignature] = useState(listSignature);
  if (listSignature !== prevSignature) {
    setPrevSignature(listSignature);
    setVisibleCount(initialLimit ?? projects.length);
  }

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

  const schedulePreview = (id: string) => {
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      setLoadedVideoId(null);
      setPreviewId(id);
    }, HOVER_VIDEO_DELAY_MS);
  };

  const cancelPreview = (id: string) => {
    clearHoverTimer();
    setPreviewId((prev) => (prev === id ? null : prev));
    setLoadedVideoId((prev) => (prev === id ? null : prev));
  };

  const cols =
    columns === 4 ? "lg:grid-cols-4" : columns === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  const allowHoverVideo =
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const displayedProjects =
    initialLimit != null && visibleCount < projects.length
      ? projects.slice(0, visibleCount)
      : projects;
  const remaining = Math.max(0, projects.length - displayedProjects.length);

  return (
    <>
      <ul className={`grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 ${cols}`}>
        {displayedProjects.map((p) => {
          const isArtwork = p.source === "artwork" || p.category === "CoverArt";
          const showLivePreview = allowHoverVideo && p.source === "local" && previewId === p.id;
          return (
            <li key={p.id} className="cv-card">
              <article
                className="group"
                onMouseEnter={() => {
                  playStudioHover();
                  if (allowHoverVideo && p.source === "local") schedulePreview(p.id);
                }}
                onMouseLeave={() => {
                  if (p.source === "local") cancelPreview(p.id);
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(p)}
                  onFocus={() => {
                    if (allowHoverVideo && p.source === "local") schedulePreview(p.id);
                  }}
                  onBlur={() => {
                    if (p.source === "local") cancelPreview(p.id);
                  }}
                  aria-label={isArtwork ? `View ${p.title}` : `Play ${p.title}`}
                  className="block w-full text-left"
                >
                  <div
                    className={`relative aspect-video overflow-hidden rounded-lg border border-border shadow-card transition duration-300 group-hover:-translate-y-0.5 group-hover:border-steel/70 ${
                      isArtwork
                        ? "bg-[radial-gradient(circle_at_center,oklch(0.23_0.014_82_/_0.32),oklch(0.1_0.006_260)_76%)]"
                        : "bg-card"
                    }`}
                  >
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center font-display text-xs uppercase tracking-[0.16em] text-muted-foreground/70">
                      {p.title}
                    </span>
                    <img
                      src={thumbUrl(p)}
                      alt={
                        isArtwork
                          ? `${p.title}, ${p.medium ?? "human-designed cover art"} by 74 STUDIO`
                          : `${p.title}, ${CATEGORY_LABELS[p.category]} video by 74 STUDIO`
                      }
                      width={480}
                      height={270}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      data-project-thumb={p.id}
                      onError={(e) => {
                        e.currentTarget.style.visibility = "hidden";
                      }}
                      className={
                        isArtwork
                          ? "relative z-[2] mx-auto h-full w-full object-contain p-2.5 drop-shadow-[0_10px_22px_rgba(0,0,0,0.72)] transition duration-300 group-hover:scale-[1.03]"
                          : `relative z-[2] h-full w-full object-cover opacity-95 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100 ${
                              p.vertical ? "object-[50%_22%]" : ""
                            }`
                      }
                    />
                    {showLivePreview && (
                      <video
                        src={embedUrl(p)}
                        muted
                        autoPlay
                        loop
                        playsInline
                        preload="none"
                        aria-hidden="true"
                        onLoadedData={() => setLoadedVideoId(p.id)}
                        className={`pointer-events-none absolute inset-0 z-[3] h-full w-full object-cover transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          p.vertical ? "object-[50%_22%]" : ""
                        } ${loadedVideoId === p.id ? "opacity-100" : "opacity-0"}`}
                      />
                    )}
                    {isArtwork ? (
                      <span
                        className="pointer-events-none absolute inset-0 z-[4] flex items-end justify-end bg-gradient-to-t from-background/55 via-transparent to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100"
                        aria-hidden="true"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-foreground/25 bg-background/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground">
                          <Maximize2 className="h-3 w-3 text-steel" />
                          View art
                        </span>
                      </span>
                    ) : (
                      <span
                        className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center bg-background/15 transition duration-300 group-hover:bg-transparent"
                        aria-hidden="true"
                      >
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-full border border-foreground/30 bg-background/90 text-foreground transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground ${
                            showLivePreview && loadedVideoId === p.id
                              ? "opacity-0 group-hover:opacity-100"
                              : "opacity-95"
                          }`}
                        >
                          <Play className="h-4 w-4 fill-current" />
                        </span>
                      </span>
                    )}
                  </div>
                </button>
                <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Link
                    to={p.id === STUDIO_SHOWREEL.id ? "/showreel" : SERVICE_ROUTE[p.category]}
                    className="text-steel transition hover:text-foreground"
                  >
                    {p.id === STUDIO_SHOWREEL.id ? "Showreel" : CATEGORY_LABELS[p.category]}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <span>{projectOriginBadge(p)}</span>
                  {p.editType && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{p.editType}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{p.concept ? "Concept" : "Commissioned"}</span>
                  {p.format && !isArtwork && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-foreground/75">{p.format.split(" ")[0]}</span>
                    </>
                  )}
                </div>
                <h3 className="mt-1.5 text-lg font-semibold leading-snug">
                  <button
                    type="button"
                    onClick={() => setOpen(p)}
                    className="text-left transition hover:text-steel"
                  >
                    {p.title}
                  </button>
                </h3>
                <p className="mt-1 font-mono text-[11px] font-medium tracking-[0.04em] text-steel/90">
                  {projectRoleLabel(p)}
                </p>
                {p.blurb ? (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {p.blurb}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">{p.client}</p>
                )}
                {p.techniques && (
                  <p className="mt-2 truncate text-xs text-muted-foreground/80">{p.techniques}</p>
                )}
              </article>
            </li>
          );
        })}
      </ul>
      {remaining > 0 && (
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => Math.min(projects.length, prev + pageSize))}
            className="btn-line"
          >
            Load more works ({remaining} remaining)
          </button>
          {remaining > pageSize && (
            <button
              type="button"
              onClick={() => setVisibleCount(projects.length)}
              className="link-steel px-3 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Show all {projects.length}
            </button>
          )}
        </div>
      )}
      <ProjectLightboxModal project={open} onClose={() => setOpen(null)} />
    </>
  );
}

export function ProjectLightboxModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
  const [copiedShowreel, setCopiedShowreel] = useState(false);
  const artworkImgRef = useRef<HTMLImageElement>(null);
  const modalReady = !!project && loadedProjectId === project.id;
  const openIsArtwork = project
    ? project.source === "artwork" || project.category === "CoverArt"
    : false;
  const isShowreel = project?.id === STUDIO_SHOWREEL.id;

  const copyShowreelShareLink = async () => {
    const shareUrl =
      typeof window !== "undefined" && window.location.origin.includes("74-studio.com")
        ? `${window.location.origin}/showreel`
        : `${SITE_URL}/showreel`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShowreel(true);
      toast.success("Showreel link copied! Ready to share anywhere.");
      window.setTimeout(() => setCopiedShowreel(false), 2500);
    } catch {
      toast.error("Could not copy automatically. Open the /showreel page to share.");
    }
  };

  const markReady = (id: string) => setLoadedProjectId((prev) => (prev === id ? prev : id));

  useEffect(() => {
    if (project && openIsArtwork && artworkImgRef.current?.complete) {
      setLoadedProjectId((prev) => (prev === project.id ? prev : project.id));
    }
  }, [project, openIsArtwork]);

  return (
    <Dialog
      open={!!project}
      onOpenChange={(o) => {
        if (!o) {
          setLoadedProjectId(null);
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-5xl border-border bg-background p-0">
        {project && (
          <>
            <div
              className={
                openIsArtwork
                  ? "relative flex min-h-[260px] w-full items-center justify-center bg-black/95 p-4 sm:p-6"
                  : project.source === "local" && project.vertical
                    ? "relative flex w-full justify-center bg-black"
                    : "relative aspect-video w-full bg-muted"
              }
            >
              {!modalReady && (
                <GlobalSkeletonLoader
                  variant="video"
                  label={
                    openIsArtwork
                      ? `Loading ${project.title} artwork`
                      : `Loading ${project.title} video`
                  }
                  className="pointer-events-none absolute inset-0 z-[1] rounded-none"
                />
              )}
              {openIsArtwork ? (
                <img
                  key={project.id}
                  ref={artworkImgRef}
                  src={thumbUrl(project)}
                  alt={`${project.title}, ${project.medium ?? "human-designed cover art"} by 74 STUDIO`}
                  onLoad={() => markReady(project.id)}
                  onError={() => markReady(project.id)}
                  className="relative z-[2] max-h-[75vh] w-auto max-w-full rounded-sm object-contain"
                />
              ) : project.source === "local" ? (
                <video
                  key={project.id}
                  src={embedUrl(project)}
                  poster={thumbUrl(project)}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  onLoadedData={() => markReady(project.id)}
                  onCanPlay={() => markReady(project.id)}
                  onError={() => markReady(project.id)}
                  className={
                    project.vertical
                      ? "relative z-[2] aspect-[9/16] max-h-[75vh] w-auto bg-black"
                      : "relative z-[2] h-full w-full bg-black"
                  }
                />
              ) : (
                <iframe
                  src={embedUrl(project)}
                  title={project.title}
                  onLoad={() => markReady(project.id)}
                  className="relative z-[2] h-full w-full"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
            <div className="p-6">
              <p className="eyebrow">
                {CATEGORY_LABELS[project.category]}
                {openIsArtwork ? " · 100% Human-Designed" : ""}
                {project.editType ? ` · ${project.editType}` : ""}
                {project.concept ? " · Concept project" : " · Commissioned work"}
              </p>
              <DialogTitle className="mt-2 font-display text-2xl">{project.title}</DialogTitle>
              <DialogDescription className="mt-1">
                {project.client}
                {openIsArtwork && project.medium
                  ? ` · ${project.medium}`
                  : project.format
                    ? ` · ${project.format}`
                    : ""}
              </DialogDescription>
              {project.blurb && <p className="mt-3 text-sm text-foreground/85">{project.blurb}</p>}
              {project.techniques && (
                <p className="mt-2 text-xs text-muted-foreground">{project.techniques}</p>
              )}
              {openIsArtwork && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    search={{
                      service: "Album Cover Artwork (Non-AI / Human-Designed)",
                      service_key: "album_cover",
                    }}
                    className="btn-chrome"
                  >
                    Commission Cover Art
                  </Link>
                  <Link to="/release-artwork" className="btn-line">
                    Cover art service details
                  </Link>
                </div>
              )}
              {isShowreel && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={copyShowreelShareLink} className="btn-chrome">
                    {copiedShowreel ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copiedShowreel ? "Link Copied" : "Copy Share Link"}
                  </button>
                  <Link to="/showreel" onClick={onClose} className="btn-line">
                    <Share2 className="h-4 w-4 text-steel" aria-hidden="true" />
                    Shareable Showreel Page
                  </Link>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                      "Watch the 74 STUDIO 60s Music Video Showreel — Gig Kimi, Kinetic Cadence, Silver Horizon, Midnight Static & Velvet Skyline.",
                    )}&url=${encodeURIComponent(`${SITE_URL}/showreel`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-line"
                  >
                    Share on X
                  </a>
                </div>
              )}
              {project.source === "youtube" && (
                <a
                  href={`https://www.youtube.com/watch?v=${project.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-steel mt-4 inline-block text-sm"
                >
                  Watch on YouTube
                </a>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Thumbnail that only loads the video player after a click, so pages stay fast. */
export function VideoFacade({ project, label }: { project: Project; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [thumbReady, setThumbReady] = useState(false);
  const thumbImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!playing && thumbImgRef.current?.complete) {
      setThumbReady(true);
    }
  }, [playing, project.id]);

  if (playing) {
    if (project.source === "local") {
      return (
        <div className="relative h-full w-full bg-black">
          {!playerReady && (
            <GlobalSkeletonLoader
              variant="video"
              label={`Loading ${label}`}
              className="pointer-events-none absolute inset-0 z-[1] h-full w-full rounded-none"
            />
          )}
          <video
            src={embedUrl(project)}
            poster={thumbUrl(project)}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onLoadedData={() => setPlayerReady(true)}
            onCanPlay={() => setPlayerReady(true)}
            onError={() => setPlayerReady(true)}
            className="relative z-[2] h-full w-full bg-black object-contain"
          />
        </div>
      );
    }
    return (
      <div className="relative h-full w-full bg-muted">
        {!playerReady && (
          <GlobalSkeletonLoader
            variant="video"
            label={`Loading ${label}`}
            className="pointer-events-none absolute inset-0 z-[1] h-full w-full rounded-none"
          />
        )}
        <iframe
          src={embedUrl(project)}
          title={label}
          onLoad={() => setPlayerReady(true)}
          className="relative z-[2] h-full w-full"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button
      type="button"
      onMouseEnter={() => playStudioHover()}
      onClick={() => {
        setPlayerReady(false);
        setPlaying(true);
      }}
      aria-label={`Play ${label}`}
      className="group relative block h-full w-full"
    >
      {!thumbReady && (
        <GlobalSkeletonLoader
          variant="video"
          label={`Loading ${label} cover`}
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full rounded-none"
        />
      )}
      <img
        ref={thumbImgRef}
        src={thumbUrl(project)}
        alt={label}
        width={480}
        height={270}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setThumbReady(true)}
        onError={() => setThumbReady(true)}
        className="relative z-[2] h-full w-full object-cover opacity-85 transition duration-500 group-hover:opacity-100"
      />
      <span className="absolute inset-0 z-[3] flex items-center justify-center" aria-hidden="true">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-foreground/30 bg-background/90 text-foreground transition group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground">
          <Play className="h-6 w-6 fill-current" />
        </span>
      </span>
    </button>
  );
}
