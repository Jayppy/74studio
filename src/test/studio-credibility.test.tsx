import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { CaseStudiesSection } from "@/components/CaseStudiesSection";
import { ClientCreditsStrip } from "@/components/ClientCreditsStrip";
import { EditingShowcases } from "@/components/EditingShowcases";
import { HeroPromo } from "@/components/Festive";
import { ProjectGrid } from "@/components/ProjectGrid";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { StudioOperationsSection } from "@/components/StudioOperationsSection";
import { PROJECTS, STUDIO_SHOWREEL } from "@/lib/portfolio";
import {
  DELIVERY_PLATFORMS,
  LOCATION_PRODUCTION_FAQ,
  PRODUCTION_DELIVERY_CATEGORIES,
  PRODUCTION_NETWORK_STEPS,
  STUDIO_CASE_STUDIES,
  STUDIO_OPERATIONS_MODEL,
  STUDIO_PIPELINE_STAGES,
  STUDIO_SLAS,
  STUDIO_SPECIALIST_BENCH,
  VERIFIED_CLIENT_CREDITS,
} from "@/lib/studio-credibility";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    hash,
    children,
    className,
  }: {
    to: string;
    hash?: string;
    children: ReactNode;
    className?: string;
  }) => (
    <a href={hash ? `${to}#${hash}` : to} className={className}>
      {children}
    </a>
  ),
}));

describe("Studio credibility features", () => {
  it("exposes the 60-second music-only flagship showreel featuring the 5 selected music videos", () => {
    expect(STUDIO_SHOWREEL.videoId).toBe("studio-showreel-60s");
    expect(STUDIO_SHOWREEL.source).toBe("local");
    expect(STUDIO_SHOWREEL.format).toContain("01:00");
    for (const track of [
      "Gig Kimi",
      "Kinetic Cadence",
      "Silver Horizon",
      "Midnight Static",
      "Velvet Skyline",
    ]) {
      expect(STUDIO_SHOWREEL.blurb).toContain(track);
    }
  });

  it("renders ClientCreditsStrip with all verified client collaborators and platforms", () => {
    render(<ClientCreditsStrip />);

    for (const credit of VERIFIED_CLIENT_CREDITS) {
      expect(screen.getByText(credit.name)).toBeTruthy();
    }
    expect(screen.getByText(DELIVERY_PLATFORMS.join(" · "))).toBeTruthy();
  });

  it("renders CaseStudiesSection for Delta Blues Outlaws & Gianfranco Pescetti and opens playable video modal", () => {
    render(<CaseStudiesSection />);

    expect(STUDIO_CASE_STUDIES).toHaveLength(2);
    expect(screen.getByText("Delta Blues Outlaws")).toBeTruthy();
    expect(screen.getByText("Gianfranco Pescetti")).toBeTruthy();

    const playButtons = screen.getAllByRole("button", { name: /play sample cut/i });
    expect(playButtons).toHaveLength(2);

    fireEvent.click(playButtons[0]!);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeTruthy();
    const videoEl = dialog.querySelector("video");
    expect(videoEl?.getAttribute("src")).toBe(
      `/portfolio-videos/${STUDIO_CASE_STUDIES[0]!.project.videoId}.mp4`,
    );
  });

  it("renders StudioGuaranteesBand with conditional SLAs, two revision rounds, NDA, and legal links", () => {
    render(<StudioGuaranteesBand />);

    expect(STUDIO_SLAS.some((sla) => sla.id === "two-revision-rounds")).toBe(true);
    expect(JSON.stringify(STUDIO_SLAS)).not.toMatch(/unlimited minor tweaks/i);
    for (const sla of STUDIO_SLAS) {
      expect(screen.getByText(sla.metric)).toBeTruthy();
      expect(screen.getByText(sla.title)).toBeTruthy();
    }
    expect(screen.getByRole("link", { name: /studio terms/i }).getAttribute("href")).toBe("/terms");
    expect(screen.getByRole("link", { name: /privacy policy/i }).getAttribute("href")).toBe(
      "/privacy",
    );
  });

  it("renders StudioOperationsSection compact variant for Homepage with 4-stage pipeline and About link", () => {
    render(<StudioOperationsSection variant="compact" />);

    expect(STUDIO_OPERATIONS_MODEL.headline).toBeTruthy();
    expect(screen.getByText(STUDIO_OPERATIONS_MODEL.headline)).toBeTruthy();
    expect(screen.getByText(STUDIO_OPERATIONS_MODEL.summary)).toBeTruthy();
    for (const stage of STUDIO_PIPELINE_STAGES) {
      expect(screen.getByText(stage.title)).toBeTruthy();
    }
    expect(screen.queryByText(STUDIO_SPECIALIST_BENCH[0]!.title)).toBeNull();
    expect(screen.getByRole("link", { name: /see how we operate/i }).getAttribute("href")).toBe(
      "/about#studio-operations",
    );
  });

  it("renders StudioOperationsSection full variant for About page with all 6 specialist disciplines", () => {
    render(<StudioOperationsSection variant="full" />);

    expect(screen.getByText(STUDIO_OPERATIONS_MODEL.headline)).toBeTruthy();
    for (const unit of STUDIO_SPECIALIST_BENCH) {
      expect(screen.getByText(unit.title)).toBeTruthy();
    }
    expect(screen.getByRole("link", { name: /brief our studio bench/i }).getAttribute("href")).toBe(
      "/contact",
    );
  });

  it("renders ProjectGrid with 70+ already-complete thumbnails without Maximum update depth exceeded", () => {
    const { container } = render(<ProjectGrid projects={PROJECTS} />);
    const thumbs = container.querySelectorAll("img[data-project-thumb]");
    expect(thumbs.length).toBe(PROJECTS.length);
  });

  it("paginates ProjectGrid when initialLimit is provided and reveals more on demand", () => {
    const { container } = render(
      <ProjectGrid projects={PROJECTS} initialLimit={12} pageSize={12} />,
    );
    expect(container.querySelectorAll("img[data-project-thumb]").length).toBe(12);

    const loadMoreBtn = screen.getByRole("button", { name: /load more works/i });
    fireEvent.click(loadMoreBtn);
    expect(container.querySelectorAll("img[data-project-thumb]").length).toBe(24);
  });

  it("debounces ProjectGrid hover video previews so quick cursor sweeps mount zero <video> nodes", () => {
    vi.useFakeTimers();
    try {
      const localProject = PROJECTS.find((p) => p.source === "local")!;
      const { container } = render(<ProjectGrid projects={[localProject]} />);
      const card = container.querySelector("article")!;

      fireEvent.mouseEnter(card);
      expect(container.querySelector("video")).toBeNull();

      act(() => {
        vi.advanceTimersByTime(100);
      });
      fireEvent.mouseLeave(card);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(container.querySelector("video")).toBeNull();

      fireEvent.mouseEnter(card);
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(container.querySelector("video")).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps non-countdown campaign components free of background 1-second interval timers", () => {
    const setIntervalSpy = vi.spyOn(globalThis, "setInterval");
    render(<HeroPromo />);
    expect(setIntervalSpy).not.toHaveBeenCalled();
    setIntervalSpy.mockRestore();
  });

  it("supports debounced play-on-hover video preview and click playback across EditingShowcases", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<EditingShowcases />);
      const cards = container.querySelectorAll("article");
      expect(cards).toHaveLength(5);

      const firstCard = cards[0]!;
      fireEvent.mouseEnter(firstCard);
      expect(container.querySelector("video")).toBeNull();

      act(() => {
        vi.advanceTimersByTime(200);
      });
      const previewVideo = container.querySelector("video");
      expect(previewVideo).not.toBeNull();
      expect(previewVideo?.getAttribute("src")).toContain("/portfolio-videos/");

      fireEvent.mouseLeave(firstCard);
      expect(container.querySelector("video")).toBeNull();

      const playButton = screen.getByRole("button", {
        name: /play youtube content editing sample/i,
      });
      fireEvent.click(playButton);
      expect(screen.getByRole("dialog")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("exposes the three delivery categories, 6 production network steps, and 5 location FAQs", () => {
    expect(PRODUCTION_DELIVERY_CATEGORIES.map((c) => c.title)).toEqual([
      "Remote Creative & Post-Production",
      "On-Location Production",
      "Full-Service Production",
    ]);
    expect(PRODUCTION_NETWORK_STEPS).toHaveLength(6);
    expect(LOCATION_PRODUCTION_FAQ).toHaveLength(5);
    expect(LOCATION_PRODUCTION_FAQ.map(([q]) => q)).toEqual([
      "Can 74 STUDIO produce music videos outside Nigeria?",
      "Do you have your own filming crews in every location?",
      "Who handles the creative direction?",
      "Can I hire 74 STUDIO for editing only?",
      "Can you manage the entire production?",
    ]);
  });
});
