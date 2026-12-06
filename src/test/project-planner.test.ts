import { describe, expect, it } from "vitest";
import { enquiryBrief, projectBriefSchema, projectPlanSchema } from "@/lib/project-planner";

describe("project planner", () => {
  const brief = {
    goals: "Launch an original single",
    deliverables: "One cover and three videos",
    timeline: "Six weeks",
  };
  const plan = {
    summary: "A cohesive release",
    recommendations: [
      {
        service: "Album Cover Artwork (Non-AI / Human-Designed)",
        reason: "Establish the visual identity",
        scope: ["Original human-designed cover"],
      },
    ],
    timeline: "Confirm dates with the studio",
    questions: ["Which platforms?"],
  };
  it("requires project goals, deliverables and timeline", () => {
    expect(projectBriefSchema.parse(brief)).toEqual(brief);
    for (const key of ["goals", "deliverables", "timeline"])
      expect(projectBriefSchema.safeParse({ ...brief, [key]: "" }).success).toBe(false);
  });
  it("rejects recommendations outside the existing service catalogue", () => {
    expect(
      projectPlanSchema.safeParse({
        ...plan,
        recommendations: [{ ...plan.recommendations[0], service: "Unlisted service" }],
      }).success,
    ).toBe(false);
  });
  it("carries the original brief and tailored starting scope into the enquiry", () => {
    const text = enquiryBrief(brief, projectPlanSchema.parse(plan));
    expect(text).toContain(brief.goals);
    expect(text).toContain(brief.deliverables);
    expect(text).toContain(brief.timeline);
    expect(text).toContain("Original human-designed cover");
  });
});
