import { Film, Captions, AudioLines, Music2, Clapperboard } from "lucide-react";
import { EDITING_SHOWCASES } from "@/lib/editing-content";
import music from "@/assets/nothing-last-forever-thumb.jpg";

const icons = [Film, Captions, AudioLines, Music2, Clapperboard];
const THUMBS = [
  "/portfolio-thumbs/tech-space-explainer.jpg",
  "/portfolio-thumbs/footwear-lookbook-reel.jpg",
  "/portfolio-thumbs/two-host-studio-discussion.jpg",
  music,
  "/portfolio-thumbs/fragrance-launch-spot.jpg",
];

export function EditingShowcases() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Choose your creative direction</p>
            <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
              <span className="text-chrome">One studio. Many editing styles.</span>
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Representative creative directions
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EDITING_SHOWCASES.map((s, i) => {
            const Icon = icons[i] ?? Film;
            return (
              <article
                key={s.title}
                className={`editing-showcase editing-${s.theme} overflow-hidden rounded-lg border border-border bg-background/95 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-steel/60`}
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <img
                    src={THUMBS[i] ?? music}
                    alt={`${s.title} visual direction`}
                    width={480}
                    height={270}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="editing-showcase-shade absolute inset-0" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 text-showcase" aria-hidden="true" />
                      <p className="font-display text-lg font-bold uppercase text-foreground">
                        {s.style}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <p className="eyebrow text-showcase">{s.category}</p>
                  <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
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
    </section>
  );
}
