import { createServerFn } from "@tanstack/react-start";
import { publicSupabase } from "@/lib/public-supabase";
import {
  INITIAL_TESTIMONIALS,
  TESTIMONIALS_SETTINGS_KEY,
  parseTestimonialsSetting,
  type Testimonial,
} from "@/lib/testimonials";

export const getTestimonials = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ reviews: Testimonial[]; persisted: boolean }> => {
    try {
      const db = publicSupabase();
      const { data, error } = await db
        .from("pricing_settings")
        .select("value")
        .eq("key", TESTIMONIALS_SETTINGS_KEY)
        .maybeSingle();

      if (error || !data?.value) {
        return { reviews: [...INITIAL_TESTIMONIALS], persisted: false };
      }

      return { reviews: parseTestimonialsSetting(data.value), persisted: true };
    } catch {
      return { reviews: [...INITIAL_TESTIMONIALS], persisted: false };
    }
  },
);
