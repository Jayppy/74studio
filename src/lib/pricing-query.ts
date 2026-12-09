import { queryOptions } from "@tanstack/react-query";
import { getPricing } from "@/lib/pricing.functions";

export const pricingQuery = queryOptions({
  queryKey: ["pricing"],
  queryFn: () => getPricing(),
});
