import { Volume2, VolumeX } from "lucide-react";
import { toggleStudioAudio, useStudioAudioEnabled } from "@/lib/studio-audio";

export function StudioSoundToggle({ className = "" }: { className?: string }) {
  const enabled = useStudioAudioEnabled();

  return (
    <button
      type="button"
      data-studio-audio-silent="true"
      onClick={() => toggleStudioAudio()}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute studio sound effects" : "Enable studio sound effects"}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition hover:border-steel hover:text-foreground ${className}`}
    >
      {enabled ? (
        <Volume2 className="h-3.5 w-3.5 text-steel" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      )}
      <span>Sound {enabled ? "On" : "Off"}</span>
    </button>
  );
}
