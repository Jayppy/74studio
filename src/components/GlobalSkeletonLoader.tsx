import { Play } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type GlobalSkeletonVariant = "portfolio" | "video" | "page";

export function GlobalSkeletonLoader({
  variant = "portfolio",
  count = 6,
  columns = 3,
  className,
  label = "Loading studio media",
}: {
  variant?: GlobalSkeletonVariant;
  count?: number;
  columns?: 2 | 3 | 4;
  className?: string;
  label?: string;
}) {
  if (variant === "video") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
        className={cn(
          "relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-md bg-background/80",
          className,
        )}
      >
        <Skeleton className="h-full w-full rounded-none" />
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border/70 bg-background/65">
            <Play className="h-4 w-4 text-muted-foreground/60" />
          </span>
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  const gridCols =
    columns === 4 ? "lg:grid-cols-4" : columns === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";

  const cards = (
    <div className={cn("grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2", gridCols)}>
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="space-y-3" aria-hidden="true">
          <div className="relative aspect-video overflow-hidden rounded-md border border-border/60">
            <Skeleton className="h-full w-full rounded-none" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-background/55">
                <Play className="h-4 w-4 text-muted-foreground/50" />
              </span>
            </div>
          </div>
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-5 w-3/4" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );

  if (variant === "page") {
    return (
      <section
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
        className={cn("mx-auto max-w-7xl px-5 pb-24 pt-20 md:pt-28", className)}
      >
        <div className="space-y-5 border-b border-border pb-12" aria-hidden="true">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-12 w-3/4 max-w-2xl md:h-16" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-2/3 max-w-lg" />
        </div>
        <div className="pt-12">{cards}</div>
        <span className="sr-only">{label}</span>
      </section>
    );
  }

  return (
    <div role="status" aria-live="polite" aria-busy="true" aria-label={label} className={className}>
      {cards}
      <span className="sr-only">{label}</span>
    </div>
  );
}
