import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { DurationCalculator } from "@/components/DurationCalculator";
import { ExecutiveResourcesBar } from "@/components/LabelAssuranceBand";
import { STUDIO_METRICS } from "@/components/StudioMetricsBanner";
import { EDITING_FAQS } from "@/lib/editing-content";
import { CREATOR_EDITING_PACKAGES } from "@/lib/editing-pricing";
import { CATALOG_V2_DEFAULTS, fallbackPricingData } from "@/lib/pricing-defaults";
import { STUDIO_CASE_STUDIES, STUDIO_PIPELINE_STAGES } from "@/lib/studio-credibility";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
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

vi.mock("@/lib/use-currency", () => ({
  useExchangeRates: () => ({ rates: {}, loading: false, error: false }),
}));

vi.mock("@/components/Festive", () => ({
  useCampaign: () => ({ now: null }),
}));

describe("Commercial audit, dual retainers & DurationCalculator switcher", () => {
  beforeEach(() => {
    navigateMock.mockReset();
  });

  it("switches between Music Video/Short Promo and YouTube/Podcast/Social flat packages & dual retainers", () => {
    const { catalog } = fallbackPricingData();
    render(
      <DurationCalculator
        catalog={catalog}
        money={(usd) => `$${usd.toFixed(2)}`}
        currency="USD"
        now={null}
        selectedKey="video_editing"
        onSelectKey={vi.fn()}
      />,
    );

    expect(screen.getByTestId("calculator-track-music")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByTestId("calculator-track-creator")).toHaveAttribute("aria-checked", "false");

    // Entering >15 mins in Music track prompts switching to flat YouTube/Podcast packages
    const durationInput = screen.getByLabelText(/final video duration in minutes/i);
    fireEvent.change(durationInput, { target: { value: "25" } });
    expect(screen.getByRole("note")).toHaveTextContent(
      /never pay per-minute math on 15–90 minute episodes/i,
    );

    // Switch to YouTube / Podcast / Social creator track
    fireEvent.click(screen.getByTestId("calculator-track-creator"));
    expect(screen.getByTestId("calculator-track-creator")).toHaveAttribute("aria-checked", "true");
    expect(CREATOR_EDITING_PACKAGES).toHaveLength(6);

    // Select Weekly Creator Growth Retainer ($500 / wk)
    fireEvent.click(screen.getByTestId("creator-pkg-weekly-creator-retainer"));
    expect(screen.getByTestId("duration-estimate-total")).toHaveTextContent("$500.00 / wk");

    // Select Monthly Visual Content Partner ($600 / mo)
    fireEvent.click(screen.getByTestId("creator-pkg-monthly-visual-partner"));
    expect(screen.getByTestId("duration-estimate-total")).toHaveTextContent("$600.00 / mo");

    // Handoff carries pre-filled creator package estimate to /contact
    fireEvent.click(screen.getByRole("button", { name: /start monthly retainer/i }));
    expect(navigateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "/contact",
        search: expect.objectContaining({
          mode: "editing",
          service: "Short-Form/Long-Form Editing",
          estimate: 600,
        }),
      }),
    );
  });

  it("standardizes Cover Artwork at $80 everywhere including fallback catalog and llms.txt", () => {
    expect(CATALOG_V2_DEFAULTS["album_cover"]?.price).toBe(80);
    const llms = fs.readFileSync(path.resolve("public/llms.txt"), "utf8");
    expect(llms).toContain("$80 USD");
    expect(llms).not.toContain("$75 USD");
  });

  it("clarifies $450 Single Release Suite exclusions and Quick FAQ addition", () => {
    expect(EDITING_FAQS[0]?.[0]).toBe(
      "Why are music videos priced per minute while YouTube and podcasts have flat packages?",
    );
    expect(CATALOG_V2_DEFAULTS["single_release"]?.summary).toMatch(/excludes on-location filming/i);
    const singleRoute = fs.readFileSync(
      path.resolve("src/routes/single-release-promo.tsx"),
      "utf8",
    );
    expect(singleRoute).toContain("Important Exclusions");
    expect(singleRoute).toContain("On-location filming shoots");
    expect(singleRoute).toContain("4 short-form promo cutdowns");
  });

  it("replaces 'unlimited minor tweaks' across credibility data & /terms and adds Brevo opt-in privacy section", () => {
    const termsSource = fs.readFileSync(path.resolve("src/routes/terms.tsx"), "utf8");
    const privacySource = fs.readFileSync(path.resolve("src/routes/privacy.tsx"), "utf8");

    expect(termsSource).not.toMatch(/unlimited minor tweaks/i);
    expect(termsSource).toMatch(/Two Consolidated Revision Rounds/i);
    expect(JSON.stringify(STUDIO_CASE_STUDIES)).not.toMatch(/unlimited minor tweaks/i);
    expect(JSON.stringify(STUDIO_PIPELINE_STAGES)).not.toMatch(/unlimited minor tweaks/i);

    const satisfiedMetric = STUDIO_METRICS.find((m) => m.id === "satisfied");
    expect(satisfiedMetric?.detail).not.toMatch(/five-star/i);

    expect(privacySource).toContain("The Visual Release Notes");
    expect(privacySource).toContain("Brevo");
  });

  it("renders Agency Production Capabilities Deck on agency resources bar", () => {
    render(<ExecutiveResourcesBar audience="agency" />);
    expect(screen.getByText("Agency Production Capabilities Deck")).toBeTruthy();
    const link = screen.getByRole("link", { name: /download agency capabilities deck/i });
    expect(link.getAttribute("href")).toBe("/74-studio-agency-capabilities-deck.pdf");
  });
});
