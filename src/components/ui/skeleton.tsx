import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted/80 ring-1 ring-inset ring-border/35",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
