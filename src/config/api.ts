/**
 * Which API the app talks to.
 *
 * "mock" (the default) starts the in-browser worker from `src/mocks`, which answers every `/api`
 * call from the seed data; requests wait for it (see `apiReady.ts`). "remote" skips the worker and
 * sends the real Auth0 access token to `VITE_BACKEND_URL`; it exists so the app can still be
 * pointed at a server that implements the same contract.
 */
export const API_MODE: "mock" | "remote" =
  import.meta.env.VITE_API_MODE === "remote" ? "remote" : "mock";

export const IS_MOCK_API = API_MODE === "mock";
