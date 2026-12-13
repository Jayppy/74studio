import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STUDIO_METRICS, StudioMetricsBanner } from "@/components/StudioMetricsBanner";
import {
  isStudioAudioEnabled,
  playStudioClick,
  playStudioHover,
  setStudioAudioEnabled,
  toggleStudioAudio,
  unlockStudioAudio,
} from "@/lib/studio-audio";

class MockAudioContext {
  state: AudioContextState = "running";
  currentTime = 1;
  destination = {} as AudioDestinationNode;
  resume = vi.fn().mockResolvedValue(undefined);
  createOscillator = vi.fn(() => {
    const param = {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    };
    return {
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      type: "sine",
      frequency: { ...param },
      gain: { ...param },
    };
  });
  createBiquadFilter = vi.fn(() => ({
    connect: vi.fn(),
    type: "lowpass",
    frequency: { setValueAtTime: vi.fn() },
  }));
  createGain = vi.fn(() => ({
    connect: vi.fn(),
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
  }));
}

describe("StudioMetricsBanner", () => {
  it("renders total completed projects, clients served, and satisfied clients", () => {
    render(<StudioMetricsBanner />);

    expect(STUDIO_METRICS).toHaveLength(3);
    expect(screen.getByText("Completed projects")).toBeInTheDocument();
    expect(screen.getByText("Clients served")).toBeInTheDocument();
    expect(screen.getByText("Satisfied clients")).toBeInTheDocument();

    expect(screen.getByTestId("studio-metric-projects")).toHaveTextContent("240+");
    expect(screen.getByTestId("studio-metric-clients")).toHaveTextContent("110+");
    expect(screen.getByTestId("studio-metric-satisfied")).toHaveTextContent("100+");
  });
});

describe("studio-audio", () => {
  const originalAudioContext = window.AudioContext;

  beforeEach(() => {
    window.localStorage.clear();
    setStudioAudioEnabled(true);
    window.AudioContext = MockAudioContext as unknown as typeof window.AudioContext;
    unlockStudioAudio();
  });

  afterEach(() => {
    window.AudioContext = originalAudioContext;
    vi.restoreAllMocks();
  });

  it("persists mute toggle state in localStorage", () => {
    expect(isStudioAudioEnabled()).toBe(true);
    expect(toggleStudioAudio()).toBe(false);
    expect(isStudioAudioEnabled()).toBe(false);
    expect(toggleStudioAudio()).toBe(true);
    expect(isStudioAudioEnabled()).toBe(true);
  });

  it("synthesizes click and hover sounds when enabled and skips when muted", () => {
    expect(playStudioClick({ force: true })).toBe(true);
    expect(playStudioHover()).toBe(true);

    setStudioAudioEnabled(false);
    expect(playStudioClick()).toBe(false);
    expect(playStudioHover()).toBe(false);
  });
});
