import { z } from "zod";

export const TESTIMONIALS_SETTINGS_KEY = "client_testimonials";

export type Testimonial = {
  id: string;
  authorName: string;
  role: string;
  rating: number;
  quote: string;
  dateLabel?: string;
  projectTitle?: string;
  projectUrl?: string;
  visible: boolean;
  position: number;
};

export const testimonialInputSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  authorName: z.string().trim().min(1, "Enter client name").max(120),
  role: z.string().trim().max(180).default(""),
  rating: z.number().int().min(1, "Rating must be between 1 and 5").max(5),
  quote: z.string().trim().min(10, "Enter review text (at least 10 characters)").max(2000),
  dateLabel: z.string().trim().max(80).optional(),
  projectTitle: z.string().trim().max(160).optional(),
  projectUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val),
      "Project link must start with https:// or http://",
    )
    .optional(),
  visible: z.boolean().default(true),
});

export type TestimonialInput = z.infer<typeof testimonialInputSchema>;

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: "gianfranco-pescetti",
    authorName: "Gianfranco Pescetti",
    role: "Singer-Songwriter, Producer & Bassist | Alternative / Art Pop",
    rating: 5,
    quote:
      "Loved working with 74 STUDIO on my music video! Super easy to work with, open to feedback, and really committed to getting it right. Highly recommend!",
    visible: true,
    position: 0,
  },
  {
    id: "delta-blues-outlaws",
    authorName: "Delta Blues Outlaws",
    role: "Songwriter Guitar/Vocal Entertainer",
    rating: 5,
    quote:
      "74 STUDIO produced a music video for my band the Delta Blues Outlaws. He did an EXCELLENT job of the production... and he's very easy to work with... we love it! The video has been seen by thousands of viewers in just a few days on platforms all across the internet. I highly recommend this video producer to anyone who needs high quality, fair price and rapid turnaround. I look forward to working with 74 STUDIO again. 5 stars!",
    projectTitle: "Blues Comes Callin' (Official Video)",
    projectUrl: "https://lnkd.in/gQu-uqTK",
    visible: true,
    position: 1,
  },
  {
    id: "mixtrapnation",
    authorName: "MixTrapNation",
    role: "Producer",
    rating: 5,
    quote: "Great work! Listen to my recommendation and communicated well appreciate your work!",
    visible: true,
    position: 2,
  },
  {
    id: "brodin-t",
    authorName: "Brodin T.",
    role: "",
    rating: 5,
    quote:
      "74 STUDIO Is very skilled in their craft and delivers amazing results. Friendly, genuine and professional. If you ever thought about making a video for anything, (In my case a music video) I would highly recommend you reach to 74 STUDIO. Keep up the great work you do and see you on the next project!",
    visible: true,
    position: 3,
  },
  {
    id: "damjan-m",
    authorName: "Damjan M.",
    role: "",
    rating: 5,
    quote:
      "I worked with 74 STUDIO for months and will happily continue working with him, cooperation is really good and U can count on quality service from them. If anyone needs aid in these things, I would really recommend U to 74 STUDIO, they does the job for sure. 10/10",
    visible: true,
    position: 4,
  },
  {
    id: "andrew-b",
    authorName: "Andrew B.",
    role: "",
    rating: 5,
    quote:
      "I requested music video clip and they followed through with quality production. Easy to work with and an eye for detail. Well worth connecting with for the amount of effort they put into their work. I will gladly work with them again!",
    visible: true,
    position: 5,
  },
];

export function isSafeHttpUrl(url: string | undefined | null): url is string {
  return !!url && /^https?:\/\/[^\s]+$/i.test(url.trim());
}

export function normalizeTestimonials(rawList: unknown): Testimonial[] {
  if (!Array.isArray(rawList)) return [...INITIAL_TESTIMONIALS];
  const valid: Testimonial[] = [];
  rawList.forEach((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return;
    const obj = item as Record<string, unknown>;
    const authorName = typeof obj["authorName"] === "string" ? obj["authorName"].trim() : "";
    const quote = typeof obj["quote"] === "string" ? obj["quote"].trim() : "";
    if (!authorName || !quote) return;
    const rawRating = Number(obj["rating"]);
    const rating = Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 5;
    const id =
      typeof obj["id"] === "string" && obj["id"].trim()
        ? obj["id"].trim().slice(0, 80)
        : `review-${index + 1}`;
    const role = typeof obj["role"] === "string" ? obj["role"].trim().slice(0, 180) : "";
    const dateLabel =
      typeof obj["dateLabel"] === "string" && obj["dateLabel"].trim()
        ? obj["dateLabel"].trim().slice(0, 80)
        : undefined;
    const projectTitle =
      typeof obj["projectTitle"] === "string" && obj["projectTitle"].trim()
        ? obj["projectTitle"].trim().slice(0, 160)
        : undefined;
    const rawUrl = typeof obj["projectUrl"] === "string" ? obj["projectUrl"].trim() : undefined;
    const projectUrl = isSafeHttpUrl(rawUrl) ? rawUrl : undefined;
    const visible = typeof obj["visible"] === "boolean" ? obj["visible"] : true;
    const position =
      typeof obj["position"] === "number" && Number.isFinite(obj["position"])
        ? obj["position"]
        : index;
    valid.push({
      id,
      authorName: authorName.slice(0, 120),
      role,
      rating,
      quote: quote.slice(0, 2000),
      ...(dateLabel ? { dateLabel } : {}),
      ...(projectTitle ? { projectTitle } : {}),
      ...(projectUrl ? { projectUrl } : {}),
      visible,
      position,
    });
  });

  if (!valid.length) return [...INITIAL_TESTIMONIALS];
  return valid
    .sort((a, b) => a.position - b.position)
    .map((item, idx) => ({ ...item, position: idx }));
}

export function parseTestimonialsSetting(rawJson: string | null | undefined): Testimonial[] {
  if (!rawJson) return [...INITIAL_TESTIMONIALS];
  try {
    const parsed: unknown = JSON.parse(rawJson);
    return normalizeTestimonials(parsed);
  } catch {
    return [...INITIAL_TESTIMONIALS];
  }
}

export function averageTestimonialRating(reviews: Testimonial[]): number {
  if (!reviews.length) return 5;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}
