import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import { Persister } from "@tanstack/react-query-persist-client";
import localforage from "localforage";

const queryClientOptions = {
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 60, // Data is fresh for 1 hour (no refetch needed)
      gcTime: 1000 * 60 * 60 * 25, // Cached data removed after 25 hours of inactivity
      refetchOnWindowFocus: false, // Don't refetch when user switches tabs
      refetchOnMount: false, // Don't refetch on component mount if data is fresh
      refetchOnReconnect: true, // Refetch when the browser regains network connection
    },
  },
};

const persister: Persister = createAsyncStoragePersister({
  storage: localforage,
});

localforage.config({
  name: "program-portal",
  storeName: "react-query-cache",
});

const queryClient = new QueryClient(queryClientOptions);

queryClient.setQueryDefaults(["user"], {
  staleTime: 1000 * 60,
  gcTime: 1000 * 60 * 60 * 2,
  retry: 1,
});

export { persister, queryClient };
