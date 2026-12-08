import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { GlobalSkeletonLoader } from "./components/GlobalSkeletonLoader";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    defaultPendingMs: 120,
    defaultPendingMinMs: 250,
    defaultPendingComponent: () => (
      <GlobalSkeletonLoader variant="page" label="Loading page content" />
    ),
  });

  return router;
};
