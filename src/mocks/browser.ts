import { setupWorker } from "msw/browser";

import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

/**
 * Registers the service worker that answers `/api` from the seed data. Everything else
 * (Auth0, Vimeo, Cloudinary) passes through untouched. Quiet in production so the console
 * stays readable; in development MSW logs each intercepted request.
 */
export const startMockWorker = async (): Promise<void> => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Service workers are not available in this browser context.");
  }
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledRequest: "bypass",
    quiet: !import.meta.env.DEV,
  });
};
