import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const FOUNDER_VISION_VIDEO_SRC = "/assets/aistudio/john-peter-vision.mp4";

type FounderPortraitPlayerProps = {
  thumbnailSrc: string;
  thumbnailAlt: string;
  thumbnailWidth: number;
  thumbnailHeight: number;
  aspectClassName: string;
  imgClassName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FounderPortraitPlayer({
  thumbnailSrc,
  thumbnailAlt,
  thumbnailWidth,
  thumbnailHeight,
  aspectClassName,
  imgClassName = "",
  open,
  onOpenChange,
}: FounderPortraitPlayerProps) {
  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Play 30-second founder studio vision video by John Peter"
        className={`group relative block w-full cursor-pointer overflow-hidden rounded-lg border border-border bg-black text-left shadow-card transition hover:border-steel/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel ${aspectClassName}`}
      >
        <img
          src={thumbnailSrc}
          alt={thumbnailAlt}
          width={thumbnailWidth}
          height={thumbnailHeight}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.02] contrast-[1.04] ${imgClassName}`}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_54%,oklch(0.08_0.008_255_/_0.78)_100%)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/10 transition group-hover:bg-background/20"
          aria-hidden="true"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-foreground/35 bg-background/88 text-foreground shadow-card transition duration-300 group-hover:scale-110 group-hover:border-steel group-hover:bg-steel group-hover:text-primary-foreground">
            <Play className="h-5 w-5 translate-x-0.5 fill-current" />
          </span>
        </span>
        <span className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded border border-white/10 bg-background/85 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/95 backdrop-blur-sm">
          <span>Director&apos;s Vision</span>
          <span className="text-gold tabular-nums">0:31</span>
        </span>
      </button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[420px] border-border bg-card p-4 sm:p-5">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="font-display text-base font-bold uppercase tracking-wide text-foreground">
              John Peter — Studio Vision
            </DialogTitle>
            <DialogDescription className="font-mono text-[11px] uppercase tracking-[0.12em] text-steel">
              Founder &amp; Creative Director · 74 STUDIO
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-md border border-border bg-black">
            {open && (
              <video
                src={FOUNDER_VISION_VIDEO_SRC}
                poster={thumbnailSrc}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="aspect-[4/5] w-full bg-black object-cover"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
