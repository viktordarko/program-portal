import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "./api";

/**
 * Nothing here is written to disk. The catalogue comes from a service worker in the same browser,
 * so a persisted copy saved no time, and it could outlive the deploy it came from.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 60, // Data is fresh for 1 hour (no refetch needed)
      refetchOnWindowFocus: false, // Don't refetch when user switches tabs
      refetchOnMount: false, // Don't refetch on component mount if data is fresh
      // A status is an answer, and asking again gets the same one. Only a lost request is retried.
      retry: (failureCount, error) => !(error instanceof ApiError) && failureCount < 1,
    },
  },
});

queryClient.setQueryDefaults(["user"], { staleTime: 1000 * 60 });
