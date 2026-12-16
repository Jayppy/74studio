import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { ProjectLightboxModal } from "@/components/ProjectGrid";
import { thumbUrl, type Project } from "@/lib/portfolio";
import { STUDIO_CASE_STUDIES } from "@/lib/studio-credibility";
import { playStudioHover } from "@/lib/studio-audio";

const HOVER_PREVIEW_DELAY_MS = 180;

export function CaseStudiesSection() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const allowHoverVideo =
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scheduleHover = (id: string) => {
    if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      setHoverId(id);
    }, HOVER_PREVIEW_DELAY_MS);
  };

  const cancelHover = (id: string) => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoverId((prev) => (prev === id ? null : prev));
  };

  return (
    <section className="cv-auto w-full border-t border-border bg-background" id="case-studies">
      <div className="studio-frame py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Case studies · Client proof</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              <span className="text-chrome">From brief to final master</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Transparent breakdowns pairing delivered client cuts with verified reviews, pipeline
            decisions, and turnaround schedules.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {STUDIO_CASE_STUDIES.map((study) => {
            const isHovering = allowHoverVideo && hoverId === study.id;
            return (
              <article
                key={study.id}
                className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition hover:border-steel/60"
                onMouseEnter={() => {
                  playStudioHover();
                  if (allowHoverVideo) scheduleHover(study.id);
                }}
                onMouseLeave={() => cancelHover(study.id)}
              >
                <button
                  type="button"
                  onClick={() => setActiveProject(study.project)}
                  aria-label={`Play ${study.projectTitle} case study video`}
                  className="group relative aspect-video w-full overflow-hidden border-b border-border bg-black text-left"
                >
                  <img
                    src={thumbUrl(study.project)}
                    alt={`${study.projectTitle} preview frame`}
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-90 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-hover:opacity-100"
                  />
                  {isHovering && (
                    <video
                      src={`/portfolio-videos/${study.project.videoId}.mp4`}
                      muted
                      autoPlay
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/20 transition group-hover:bg-background/5"
                    aria-hidden="true"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-foreground/30 bg-background/90 text-foreground transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground">
                      <Play className="h-5 w-5 fill-current" />
                    </span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-steel tabular-nums">
                    {study.discipline} · {study.duration} · {study.turnaroundSla}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                    {study.client}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
                    {study.clientSubtitle}
                  </p>

                  <dl className="mt-6 space-y-4 border-t border-border/80 pt-5 text-sm">
                    <div>
                      <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/75">
                        74 STUDIO role
                      </dt>
                      <dd className="mt-1 font-medium text-steel">{study.studioRole}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/75">
                        Brief
                      </dt>
                      <dd className="mt-1 leading-relaxed text-muted-foreground">{study.brief}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/75">
                        Production pipeline
                      </dt>
                      <dd className="mt-1 leading-relaxed text-muted-foreground">
                        {study.pipeline}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/75">
                        Deliverables
                      </dt>
                      <dd className="mt-1 font-mono text-xs text-foreground/85 tabular-nums">
                        {study.deliverables}
                      </dd>
                    </div>
                  </dl>

                  <blockquote className="mt-6 border-t border-border/80 pt-5">
                    <p className="text-sm italic leading-relaxed text-foreground/90">
                      “{study.outcomeQuote}”
                    </p>
                    <footer className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-gold">
                      {study.outcomeNote}
                    </footer>
                  </blockquote>

                  <div className="mt-7 flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveProject(study.project)}
                      className="btn-line inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5 fill-current text-steel" />
                      Play sample cut
                    </button>
                    <Link
                      to="/contact"
                      search={study.serviceInquiry}
                      className="link-steel inline-flex items-center gap-1 font-display text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0"
                    >
                      Book a similar project <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectLightboxModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
