/**
 * Which API the app talks to.
 *
 * "mock" (the default) registers the in-browser MSW worker from `src/mocks` before the
 * first render, so every `/api` call is answered locally from the seed data. "remote"
 * skips the worker and sends the real Auth0 access token to `VITE_BACKEND_URL`; it exists
 * so the app can still be pointed at a server that implements the same contract.
 */
export const API_MODE: "mock" | "remote" =
  import.meta.env.VITE_API_MODE === "remote" ? "remote" : "mock";

export const IS_MOCK_API = API_MODE === "mock";
