import { queryOptions } from "@tanstack/react-query";
import { listCoverArt } from "@/lib/cover-art.functions";

export const coverArtQuery = queryOptions({
  queryKey: ["cover-art"],
  queryFn: () => listCoverArt(),
});
