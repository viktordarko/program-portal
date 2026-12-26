import { IS_MOCK_API } from "./api";

/** The in-browser API could not start, so nothing that needs data will work in this browser. */
export class MockUnavailableError extends Error {
  override readonly name = "MockUnavailableError";
}

const start = async (): Promise<void> => {
  try {
    const { startMockWorker } = await import("@/mocks/browser");
    await startMockWorker();
  } catch (error) {
    throw new MockUnavailableError(error instanceof Error ? error.message : String(error), {
      cause: error,
    });
  }
};

let ready: Promise<void> | undefined;

/**
 * Resolves once something is listening for `/api`. A request sent before the service worker
 * controls the page reaches the static host instead, which answers any path with index.html, so
 * `apiFetch` waits here. Pages render meanwhile: only data waits, not the first paint.
 *
 * Outside a browser (the test runner) the caller has its own server, so there is nothing to start.
 */
export const apiReady = (): Promise<void> => {
  if (!IS_MOCK_API || import.meta.env.MODE === "test") return Promise.resolve();
  ready ??= start();
  return ready;
};
