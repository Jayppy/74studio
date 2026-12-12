import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { averageTestimonialRating, isSafeHttpUrl, type Testimonial } from "@/lib/testimonials";

export function TestimonialsCarousel({ reviews }: { reviews: Testimonial[] }) {
  const visible = useMemo(() => reviews.filter((r) => r.visible), [reviews]);
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!visible.length) return null;

  const avg = averageTestimonialRating(visible).toFixed(1);
  const total = visible.length;

  function scrollToIndex(nextIndex: number) {
    const clamped = ((nextIndex % total) + total) % total;
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children.item(clamped) as HTMLElement | null;
    if (!card) return;
    track.scrollTo({
      left: card.offsetLeft,
      behavior: "smooth",
    });
  }

  function handleScroll() {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || !track.children.length) return;
      const scrollLeft = track.scrollLeft;
      let closest = 0;
      let minDistance = Infinity;
      for (let i = 0; i < track.children.length; i++) {
        const child = track.children.item(i) as HTMLElement | null;
        if (!child) continue;
        const dist = Math.abs(child.offsetLeft - scrollLeft);
        if (dist < minDistance) {
          minDistance = dist;
          closest = i;
        }
      }
      setActiveIndex((prev) => (prev === closest ? prev : closest));
    });
  }

  return (
    <section
      id="client-testimonials"
      aria-label="Client testimonials and ratings"
      className="cv-auto w-full overflow-x-clip border-t border-border bg-background py-24"
    >
      <div className="studio-frame min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Client Reviews</p>
            <h2 className="mt-3 text-3xl font-bold uppercase sm:text-4xl md:text-5xl">
              <span className="text-chrome">Trusted by Artists & Creators</span>
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1" aria-label={`Rated ${avg} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-steel text-steel" aria-hidden="true" />
                ))}
              </div>
              <span className="font-mono font-semibold text-foreground">{avg} / 5.0</span>
              <span aria-hidden="true">·</span>
              <span>
                {total} verified creator {total === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              aria-label="Previous testimonial"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card text-foreground transition hover:border-steel hover:text-steel"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              aria-label="Next testimonial"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card text-foreground transition hover:border-steel hover:text-steel"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              scrollToIndex(activeIndex + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              scrollToIndex(activeIndex - 1);
            }
          }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Testimonials slider"
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 outline-none focus-visible:ring-2 focus-visible:ring-steel/40 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {visible.map((review) => {
            const safeUrl = isSafeHttpUrl(review.projectUrl) ? review.projectUrl : null;
            return (
              <article
                key={review.id}
                data-testid={`testimonial-card-${review.id}`}
                className="flex w-full shrink-0 snap-start flex-col rounded-lg border border-border bg-card p-6 shadow-card transition hover:border-steel/50 md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= review.rating ? "fill-steel text-steel" : "text-border"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  {review.dateLabel ? (
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {review.dateLabel}
                    </span>
                  ) : (
                    <Quote className="h-4 w-4 text-steel/50" aria-hidden="true" />
                  )}
                </div>

                <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-foreground/90">
                  “{review.quote}”
                </blockquote>

                {review.projectTitle && (
                  <div className="mt-4 pt-2">
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-steel transition hover:text-foreground"
                      >
                        {review.projectTitle}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="font-mono text-xs text-muted-foreground">
                        {review.projectTitle}
                      </p>
                    )}
                  </div>
                )}

                <footer className="mt-5 border-t border-border/80 pt-4">
                  <p className="font-display text-base font-bold uppercase tracking-wide text-foreground">
                    {review.authorName}
                  </p>
                  {review.role && (
                    <p className="mt-1 text-xs leading-snug text-muted-foreground">{review.role}</p>
                  )}
                </footer>
              </article>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2" aria-label="Choose slide">
          {visible.map((review, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => scrollToIndex(index)}
                aria-label={`View review by ${review.authorName}`}
                aria-current={active ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${
                  active ? "w-8 bg-steel" : "w-2 bg-border hover:bg-muted-foreground"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
