import { describe, expect, it } from "vitest";
import { contactSchema, PROJECT_TYPES } from "@/routes/contact";
import { SERVICES } from "@/lib/site";

const inquiry = {
  name: "Service validation test",
  email: "test@example.com",
  description: "Visual direction for an upcoming single release.",
};

describe("Music service inquiries", () => {
  it("accepts and retains the exact human-designed artwork selection", () => {
    const service = "Album Cover Artwork (Non-AI / Human-Designed)";
    expect(contactSchema.parse({ ...inquiry, service }).service).toBe(service);
  });
  it("accepts and retains the exact three-deliverable release selection", () => {
    const service =
      "Complete Single Release Promo Content (Cover Art + Music Video + Short Promo Visualizer)";
    expect(contactSchema.parse({ ...inquiry, service }).service).toBe(service);
  });
  it.each([
    "Music Video Shoot (On-Location Filming)",
    "Full Music Video Production (Direction + Filming + Post)",
    "Creative Direction & Production Planning",
    "Music Video Production + Promotional Content",
    "Label / Management Multi-Artist Partnership",
    "Agency Production Partner Inquiry",
    "AI Music Video",
    "2D Animation",
    "3D Music Video",
    "Lyric Video",
    "Music Visualizer",
    "Short-Form/Long-Form Editing",
    "Custom Project",
  ])("preserves the existing %s option", (service) => {
    expect(SERVICES).toContain(service);
    expect(contactSchema.parse({ ...inquiry, service }).service).toBe(service);
  });
  it("exposes all 8 required project type categories", () => {
    expect(PROJECT_TYPES).toEqual([
      "Music video production",
      "Music video editing",
      "Cinematic promotional video",
      "Artist promotional content",
      "Visualizer or lyric video",
      "Animation and motion graphics",
      "Full-service visual production",
      "Other",
    ]);
  });
  it("still rejects an unsupported service", () => {
    expect(contactSchema.safeParse({ ...inquiry, service: "Unknown service" }).success).toBe(false);
  });
});
