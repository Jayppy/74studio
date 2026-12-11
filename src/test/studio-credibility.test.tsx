import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { CaseStudiesSection } from "@/components/CaseStudiesSection";
import { ClientCreditsStrip } from "@/components/ClientCreditsStrip";
import { StudioGuaranteesBand } from "@/components/StudioGuaranteesBand";
import { STUDIO_SHOWREEL } from "@/lib/portfolio";
import {
  DELIVERY_PLATFORMS,
  STUDIO_CASE_STUDIES,
  STUDIO_SLAS,
  VERIFIED_CLIENT_CREDITS,
} from "@/lib/studio-credibility";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe("Studio credibility features", () => {
  it("exposes the 60-second flagship showreel referencing Delta Blues Outlaws and 30 Seconds Demo", () => {
    expect(STUDIO_SHOWREEL.videoId).toBe("studio-showreel-60s");
    expect(STUDIO_SHOWREEL.source).toBe("local");
    expect(STUDIO_SHOWREEL.format).toContain("01:00");
    expect(STUDIO_SHOWREEL.blurb).toContain("Delta Blues Outlaws");
    expect(STUDIO_SHOWREEL.blurb).toContain("30 Seconds Demo");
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

  it("renders StudioGuaranteesBand with confirmed SLAs, unlimited minor tweaks, NDA, and legal links", () => {
    render(<StudioGuaranteesBand />);

    for (const sla of STUDIO_SLAS) {
      expect(screen.getByText(sla.metric)).toBeTruthy();
      expect(screen.getByText(sla.title)).toBeTruthy();
    }
    expect(screen.getByRole("link", { name: /studio terms/i }).getAttribute("href")).toBe("/terms");
    expect(screen.getByRole("link", { name: /privacy policy/i }).getAttribute("href")).toBe(
      "/privacy",
    );
  });
});
