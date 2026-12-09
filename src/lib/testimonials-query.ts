import { queryOptions } from "@tanstack/react-query";
import { getTestimonials } from "@/lib/testimonials.functions";

export const testimonialsQuery = queryOptions({
  queryKey: ["testimonials"],
  queryFn: () => getTestimonials(),
});
