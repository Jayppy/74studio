import { useSyncExternalStore } from "react";

const STORAGE_KEY = "studio_audio_enabled";
const HOVER_COOLDOWN_MS = 75;
const CLICK_COOLDOWN_MS = 45;

let audioContext: AudioContext | null = null;
let unlocked = false;
let lastHoverAt = 0;
let lastClickAt = 0;
let lastTouchAt = 0;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) listener();
}

export function isStudioAudioEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw !== "false";
  } catch {
    return true;
  }
}

export function setStudioAudioEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    /* Ignore storage errors in restricted browsing contexts. */
  }
  notifyListeners();
}

export function toggleStudioAudio(): boolean {
  const next = !isStudioAudioEnabled();
  setStudioAudioEnabled(next);
  if (next) {
    unlockStudioAudio();
    playStudioClick({ force: true });
  }
  return next;
}

function subscribeAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStudioAudioEnabled(): boolean {
  return useSyncExternalStore(subscribeAudio, isStudioAudioEnabled, () => true);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) {
    try {
      audioContext = new Ctor();
    } catch {
      return null;
    }
  }
  return audioContext;
}

export function unlockStudioAudio(): void {
  if (typeof window === "undefined") return;
  const ctx = getAudioContext();
  if (!ctx) return;
  unlocked = true;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      /* Browser may delay unlock until next direct gesture. */
    });
  }
}

function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Subtle hardware-console tactile detent for button and control clicks.
 */
export function playStudioClick(options?: { force?: boolean }): boolean {
  if (typeof window === "undefined") return false;
  if (!options?.force && !isStudioAudioEnabled()) return false;
  if (!options?.force && isReducedMotion()) return false;

  const nowMs = Date.now();
  if (!options?.force && nowMs - lastClickAt < CLICK_COOLDOWN_MS) return false;
  lastClickAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;

    // Warm low-mid console detent
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.036);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.042, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.044);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.048);

    // Subtle crisp transient sheen
    const tick = ctx.createOscillator();
    const tickGain = ctx.createGain();
    tick.type = "sine";
    tick.frequency.setValueAtTime(1280, t);
    tick.frequency.exponentialRampToValueAtTime(720, t + 0.014);

    tickGain.gain.setValueAtTime(0.0001, t);
    tickGain.gain.linearRampToValueAtTime(0.016, t + 0.002);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

    tick.connect(tickGain);
    tickGain.connect(ctx.destination);
    tick.start(t);
    tick.stop(t + 0.02);

    return true;
  } catch {
    return false;
  }
}

/**
 * Quiet, brushed-metal shimmer tick when hovering portfolio showcase cards.
 */
export function playStudioHover(): boolean {
  if (typeof window === "undefined") return false;
  if (!isStudioAudioEnabled()) return false;
  if (isReducedMotion()) return false;

  const nowMs = Date.now();
  // Skip synthesized hover directly after touch interaction so mobile taps do not double-trigger.
  if (nowMs - lastTouchAt < 450) return false;
  if (nowMs - lastHoverAt < HOVER_COOLDOWN_MS) return false;
  lastHoverAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx || (!unlocked && ctx.state === "suspended")) return false;
  if (ctx.state === "suspended") return false;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(690, t + 0.026);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.02, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.036);

    return true;
  } catch {
    return false;
  }
}

export function markTouchInteraction(): void {
  lastTouchAt = Date.now();
}

const BUTTON_CLICK_SELECTOR = [
  "button:not([disabled]):not([data-studio-audio-silent])",
  "a.btn-chrome",
  "a.btn-line",
  "a.btn-gold",
  "a.btn-discord",
  '[role="tab"]',
  '[role="button"]:not([aria-disabled="true"])',
].join(",");

/**
 * Installs document-level audio unlock and subtle delegated click feedback for interactive buttons.
 */
export function installStudioAudioListeners(): () => void {
  if (typeof window === "undefined") return () => {};

  const onFirstGesture = () => {
    unlockStudioAudio();
  };

  const onTouchStart = () => {
    markTouchInteraction();
    unlockStudioAudio();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      markTouchInteraction();
    }
    unlockStudioAudio();
  };

  const onClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const trigger = target.closest(BUTTON_CLICK_SELECTOR);
    if (!trigger) return;
    playStudioClick();
  };

  window.addEventListener("keydown", onFirstGesture, { passive: true });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("click", onClick, { capture: true });

  return () => {
    window.removeEventListener("keydown", onFirstGesture);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("click", onClick, { capture: true });
  };
}
