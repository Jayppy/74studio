import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  INITIAL_TESTIMONIALS,
  averageTestimonialRating,
  isSafeHttpUrl,
  parseTestimonialsSetting,
  testimonialInputSchema,
} from "@/lib/testimonials";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";

describe("client testimonials data and carousel", () => {
  it("includes all 6 initial client reviews with verified details", () => {
    expect(INITIAL_TESTIMONIALS).toHaveLength(6);
    expect(INITIAL_TESTIMONIALS.map((r) => r.authorName)).toEqual([
      "Gianfranco Pescetti",
      "Delta Blues Outlaws",
      "MixTrapNation",
      "Brodin T.",
      "Damjan M.",
      "Andrew B.",
    ]);
    const gianfranco = INITIAL_TESTIMONIALS[0];
    expect(gianfranco?.dateLabel).toBeUndefined();
    expect(gianfranco?.quote).toContain("74 STUDIO");
    const delta = INITIAL_TESTIMONIALS[1];
    expect(delta?.projectUrl).toBe("https://lnkd.in/gQu-uqTK");
    expect(INITIAL_TESTIMONIALS.every((r) => !/\bJohn\b/i.test(r.quote))).toBe(true);
    expect(averageTestimonialRating(INITIAL_TESTIMONIALS)).toBe(5);
  });

  it("parses stored admin reviews and strips unsafe URLs", () => {
    const raw = JSON.stringify([
      {
        id: "custom-1",
        authorName: "Nova",
        role: "Indie Artist",
        rating: 5,
        quote: "Super clean editing and fast delivery.",
        projectTitle: "Test",
        projectUrl: "javascript:alert(1)",
        visible: true,
        position: 0,
      },
      {
        id: "custom-2",
        authorName: "Hidden Client",
        role: "",
        rating: 4,
        quote: "Hidden review should stay in storage.",
        visible: false,
        position: 1,
      },
    ]);
    const parsed = parseTestimonialsSetting(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.projectUrl).toBeUndefined();
    expect(parsed[1]?.visible).toBe(false);
    expect(isSafeHttpUrl("https://74-studio.com")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
  });

  it("validates admin form inputs cleanly", () => {
    expect(
      testimonialInputSchema.safeParse({
        authorName: "Kairo",
        role: "Music Producer",
        rating: 5,
        quote: "Amazing visual storytelling and rhythm on our release.",
      }).success,
    ).toBe(true);

    expect(
      testimonialInputSchema.safeParse({
        authorName: "",
        role: "",
        rating: 5,
        quote: "Valid quote text here.",
      }).success,
    ).toBe(false);

    expect(
      testimonialInputSchema.safeParse({
        authorName: "Kairo",
        role: "",
        rating: 6,
        quote: "Rating out of bounds.",
      }).success,
    ).toBe(false);
  });

  it("renders visible testimonials in the carousel and omits hidden ones", () => {
    const sample = [
      ...INITIAL_TESTIMONIALS.slice(0, 2),
      {
        id: "hidden-item",
        authorName: "Hidden Person",
        role: "Artist",
        rating: 5,
        quote: "Should not appear publicly when visible is false.",
        visible: false,
        position: 2,
      },
    ];
    const html = renderToStaticMarkup(<TestimonialsCarousel reviews={sample} />);
    expect(html).toContain("Gianfranco Pescetti");
    expect(html).toContain("Delta Blues Outlaws");
    expect(html).toContain("https://lnkd.in/gQu-uqTK");
    expect(html).not.toContain("Hidden Person");
  });
});
