import { Film, Captions, AudioLines, Music2, Clapperboard } from "lucide-react";
import { EDITING_SHOWCASES } from "@/lib/editing-content";
import demo from "@/assets/thirty-seconds-demo-thumb.jpg";
import music from "@/assets/nothing-last-forever-thumb.jpg";
const icons = [Film, Captions, AudioLines, Music2, Clapperboard];
export function EditingShowcases() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <p className="eyebrow">Choose your creative direction</p>
        <h2 className="mt-3 text-3xl font-bold uppercase md:text-5xl">
          One studio. Many editing styles.
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EDITING_SHOWCASES.map((s, i) => {
            const Icon = icons[i] ?? Film;
            return (
              <article
                key={s.title}
                className={`editing-showcase editing-${s.theme} overflow-hidden rounded-md border border-border bg-background`}
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <img
                    src={i === 3 ? music : demo}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="editing-showcase-shade absolute inset-0" />
                  <div className="absolute inset-0 flex flex-col justify-between p-5">
                    <p className="text-xs font-semibold uppercase text-foreground">
                      Service example · not client work
                    </p>
                    <div>
                      <Icon className="mb-2 h-7 w-7 text-showcase" />
                      <p className="font-display text-xl font-bold uppercase text-foreground">
                        {s.style}
                      </p>
                      <div className="mt-3 flex gap-1" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span key={n} className="h-1 flex-1 bg-showcase" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <p className="eyebrow text-showcase">{s.category}</p>
                  <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm font-semibold text-steel">{s.format}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.platforms}</p>
                  <p className="mt-4 text-sm text-muted-foreground">{s.techniques}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
