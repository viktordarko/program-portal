import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchWithETag } from "@/components/Reused/handlers/apiHandlers";
import { queryClient } from "@/utilities/queryClient";

/**
 * The ETag lives in localStorage and survives a reload, but the query it describes is
 * excluded from persistence (shouldDehydrateQuery in main.tsx). So the two could
 * disagree: a cold session still held the ETag, sent a conditional request, got a
 * correct 304, had nothing to return, and threw — burning a request plus a retry on
 * the common path where the catalog has not changed.
 */

// localStorage is stubbed rather than borrowed from an environment: Node 22 defines the
// global as `undefined` without --localstorage-file, and it shadows jsdom's. The subject
// here is fetchWithETag's logic, not the browser's storage.
const store = (() => {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    clear: () => {
      map.clear();
    },
  };
})();

const KEY = "testQuery";
const ETAG_KEY = "testETag";

const jsonResponse = (body: unknown, eTag: string) =>
  new Response(JSON.stringify(body), { status: 200, headers: { ETag: eTag } });

const notModified = () => new Response(null, { status: 304 });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  store.clear();
  queryClient.clear();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("localStorage", store);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const sentETag = (call = 0) => {
  const init = fetchMock.mock.calls[call]?.[1] as RequestInit | undefined;
  return (init?.headers as Record<string, string> | undefined)?.["If-None-Match"];
};

describe("fetchWithETag", () => {
  it("does not send If-None-Match when nothing is cached to fall back on", async () => {
    store.setItem(ETAG_KEY, '"stale-from-a-previous-session"');

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }, '"fresh"'));
    await fetchWithETag("https://example.test/api", KEY, ETAG_KEY);

    expect(
      sentETag(),
      "a conditional request with an empty cache can only 304 into a dead end",
    ).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("stores the ETag returned by a 200", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }, '"v1"'));
    await fetchWithETag("https://example.test/api", KEY, ETAG_KEY);
    expect(store.getItem(ETAG_KEY)).toBe('"v1"');
  });

  it("sends If-None-Match and serves the cache on a 304 once data is warm", async () => {
    queryClient.setQueryData([KEY], { ok: "cached" });
    store.setItem(ETAG_KEY, '"v1"');

    fetchMock.mockResolvedValueOnce(notModified());
    const result = await fetchWithETag("https://example.test/api", KEY, ETAG_KEY);

    expect(sentETag()).toBe('"v1"');
    expect(result).toEqual({ ok: "cached" });
  });

  it("returns the fresh body when the catalog has actually changed", async () => {
    queryClient.setQueryData([KEY], { ok: "old" });
    store.setItem(ETAG_KEY, '"v1"');

    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: "new" }, '"v2"'));
    const result = await fetchWithETag("https://example.test/api", KEY, ETAG_KEY);

    expect(result).toEqual({ ok: "new" });
    expect(store.getItem(ETAG_KEY)).toBe('"v2"');
  });
});
