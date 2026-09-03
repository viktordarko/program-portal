import "./styles/global.css";
import "./styles/layout.css";
import { defaultShouldDehydrateQuery, Query } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import React from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { persister, queryClient } from "./utilities/queryClient";

/**
 * Public catalog data only. This snapshot is written to IndexedDB, where it outlives the
 * tab and the session, so nothing user-scoped may reach it.
 *
 * Deliberately an allowlist. The denylist this replaces persisted every key that nobody
 * had thought to exclude, which meant the safe default for a new query was "write it to
 * disk" — the wrong way round for a store that holds a member's data.
 */
const PERSISTED_QUERY_KEYS = new Set(["allProducts", "welcomeProgramFields"]);

const shouldDehydrateQuery = (query: Query) => {
  const [key] = query.queryKey;
  return (
    typeof key === "string" && PERSISTED_QUERY_KEYS.has(key) && defaultShouldDehydrateQuery(query)
  );
};

const rootElement = document.querySelector("#root");
if (!rootElement) {
  throw new Error("Root element #root is missing from index.html");
}

const root = createRoot(rootElement);

root.render(
  <React.StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        dehydrateOptions: {
          shouldDehydrateQuery: shouldDehydrateQuery,
        },
      }}
    >
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </PersistQueryClientProvider>
  </React.StrictMode>,
);
