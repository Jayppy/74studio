import { z } from "zod";
import { SERVICES } from "./site";

export const projectBriefSchema = z.object({
  goals: z
    .string()
    .trim()
    .min(10, "Describe your project goals in at least 10 characters.")
    .max(1800),
  deliverables: z.string().trim().min(5, "Tell us which deliverables you need.").max(1200),
  timeline: z.string().trim().min(3, "Tell us your target date or timeframe.").max(300),
});
export type ProjectBrief = z.infer<typeof projectBriefSchema>;

export const projectPlanSchema = z.object({
  summary: z.string().min(1).max(700),
  recommendations: z
    .array(
      z.object({
        service: z.enum(SERVICES),
        reason: z.string().min(1).max(500),
        scope: z.array(z.string().min(1).max(300)).min(1).max(5),
      }),
    )
    .min(1)
    .max(3),
  timeline: z.string().min(1).max(700),
  questions: z.array(z.string().min(1).max(250)).max(4),
});
export type ProjectPlan = z.infer<typeof projectPlanSchema>;

export function enquiryBrief(brief: ProjectBrief, plan: ProjectPlan) {
  return [
    `Project goals: ${brief.goals}`,
    `Deliverables: ${brief.deliverables}`,
    `Timeline: ${brief.timeline}`,
    `AI starting scope (subject to studio review): ${plan.summary}`,
    ...plan.recommendations.map((r) => `${r.service}: ${r.scope.join("; ")}`),
    `Timeline considerations: ${plan.timeline}`,
    ...(plan.questions.length ? [`To confirm: ${plan.questions.join("; ")}`] : []),
  ]
    .join("\n\n")
    .slice(0, 5000);
}
