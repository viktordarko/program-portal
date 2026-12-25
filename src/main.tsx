import "@fontsource-variable/sofia-sans";
import "@fontsource-variable/sofia-sans-extra-condensed";
import "./styles/global.css";
import "./styles/layout.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { apiReady } from "./config/apiReady";
import { queryClient } from "./utilities/queryClient";

// Every deploy renames the chunks. A tab opened before one asks for files that are gone, and
// reloading picks up the new index.html. Once per minute at most, so a real outage cannot loop.
const RELOADED_AT = "chunk-reload";
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem(RELOADED_AT) ?? 0);
  if (Date.now() - last < 60_000) return;
  event.preventDefault();
  sessionStorage.setItem(RELOADED_AT, Date.now().toString());
  window.location.reload();
});

const rootElement = document.querySelector("#root");
if (!rootElement) {
  throw new Error("Root element #root is missing from index.html");
}

// Starts now rather than at the first query. A failure is reported there, where it can be shown.
void Promise.allSettled([apiReady()]);

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
