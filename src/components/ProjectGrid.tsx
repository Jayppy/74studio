import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Maximize2, Play } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GlobalSkeletonLoader } from "@/components/GlobalSkeletonLoader";
import { CATEGORY_LABELS, SERVICE_ROUTE, embedUrl, thumbUrl, type Project } from "@/lib/portfolio";
import { playStudioHover } from "@/lib/studio-audio";

export function ProjectGrid({
  projects,
  columns = 3,
}: {
  projects: Project[];
  columns?: 2 | 3 | 4;
}) {
  const [open, setOpen] = useState<Project | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [loadedThumbs, setLoadedThumbs] = useState<Record<string, boolean>>({});

  const cols =
    columns === 4 ? "lg:grid-cols-4" : columns === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  const allowHoverVideo =
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const markThumbDone = (id: string) =>
    setLoadedThumbs((prev) => (prev[id] ? prev : { ...prev, [id]: true }));

  return (
    <>
      <ul className={`grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 ${cols}`}>
        {projects.map((p) => {
          const isArtwork = p.source === "artwork" || p.category === "CoverArt";
          const showLivePreview = allowHoverVideo && p.source === "local" && previewId === p.id;
          const thumbPending = !loadedThumbs[p.id];
          return (
            <li key={p.id}>
              <article
                className="group"
                onMouseEnter={() => {
                  playStudioHover();
                  if (p.source === "local") setPreviewId(p.id);
                }}
                onMouseLeave={() => {
                  if (previewId === p.id) setPreviewId(null);
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(p)}
                  onFocus={() => {
                    if (p.source === "local") setPreviewId(p.id);
                  }}
                  onBlur={() => {
                    if (previewId === p.id) setPreviewId(null);
                  }}
                  aria-label={isArtwork ? `View ${p.title}` : `Play ${p.title}`}
                  className="block w-full text-left"
                >
                  <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-card shadow-card transition duration-300 group-hover:-translate-y-0.5 group-hover:border-steel/70">
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center font-display text-xs uppercase tracking-[0.16em] text-muted-foreground/70">
                      {p.title}
                    </span>
                    {thumbPending && (
                      <GlobalSkeletonLoader
                        variant="video"
                        label={`Loading ${p.title} preview`}
                        className="pointer-events-none absolute inset-0 z-[1] rounded-none"
                      />
                    )}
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
                      ref={(el) => {
                        if (el?.complete) markThumbDone(p.id);
                      }}
                      onLoad={() => markThumbDone(p.id)}
                      onError={(e) => {
                        e.currentTarget.style.visibility = "hidden";
                        markThumbDone(p.id);
                      }}
                      className={`relative z-[2] h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100 ${
                        p.vertical ? "object-[50%_22%]" : ""
                      }`}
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
                        className={`pointer-events-none absolute inset-0 z-[3] h-full w-full object-cover ${
                          p.vertical ? "object-[50%_22%]" : ""
                        }`}
                      />
                    )}
                    {isArtwork ? (
                      <span
                        className="pointer-events-none absolute inset-0 z-[4] flex items-end justify-end bg-gradient-to-t from-background/55 via-transparent to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100"
                        aria-hidden="true"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-foreground/25 bg-background/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground backdrop-blur-sm">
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
                          className={`flex h-12 w-12 items-center justify-center rounded-full border border-foreground/30 bg-background/85 text-foreground backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground ${
                            showLivePreview ? "opacity-0 group-hover:opacity-100" : "opacity-95"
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
                    to={SERVICE_ROUTE[p.category]}
                    className="text-steel transition hover:text-foreground"
                  >
                    {CATEGORY_LABELS[p.category]}
                  </Link>
                  {isArtwork ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Non-AI</span>
                    </>
                  ) : null}
                  {p.editType && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{p.editType}</span>
                    </>
                  )}
                  {p.concept && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Concept</span>
                    </>
                  )}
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
  const modalReady = !!project && loadedProjectId === project.id;
  const openIsArtwork = project
    ? project.source === "artwork" || project.category === "CoverArt"
    : false;

  const markReady = (id: string) => setLoadedProjectId(id);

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
                  src={thumbUrl(project)}
                  alt={`${project.title}, ${project.medium ?? "human-designed cover art"} by 74 STUDIO`}
                  ref={(el) => {
                    if (el?.complete) markReady(project.id);
                  }}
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
                {project.category === "Editing"
                  ? project.concept
                    ? " · Concept project"
                    : " · Commissioned work"
                  : project.concept
                    ? " · Concept project"
                    : ""}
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
                  <Link to="/album-cover-artwork" className="btn-line">
                    Cover art service details
                  </Link>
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
        src={thumbUrl(project)}
        alt={label}
        width={480}
        height={270}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        ref={(el) => {
          if (el?.complete) setThumbReady(true);
        }}
        onLoad={() => setThumbReady(true)}
        onError={() => setThumbReady(true)}
        className="relative z-[2] h-full w-full object-cover opacity-85 transition duration-500 group-hover:opacity-100"
      />
      <span className="absolute inset-0 z-[3] flex items-center justify-center" aria-hidden="true">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-foreground/30 bg-background/80 text-foreground backdrop-blur transition group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground">
          <Play className="h-6 w-6 fill-current" />
        </span>
      </span>
    </button>
  );
}
