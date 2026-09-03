// Every generic in this file is a return-only parser generic: the caller names the
// shape it expects from an endpoint, and there is no argument to infer it from.
// oxlint-disable typescript/no-unnecessary-type-parameters
import { queryClient } from "@/utilities/queryClient";

/**
 * The single trust boundary between the API and our types.
 *
 * `Response.json()` is typed `any`, and nothing at runtime verifies that a body
 * matches the shape the caller names — so this assertion declares the API
 * contract rather than proving it. It is deliberately centralised here instead
 * of repeated at every fetch site, so there is exactly one place to change if we
 * ever introduce runtime validation. The type parameter is return-only for the
 * same reason: there is no input to infer from.
 */
export const parseJson = async <T>(response: Response): Promise<T> =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the trust boundary, see above
  (await response.json()) as T;

export const handleResponse = async <T>(
  response: Response,
): Promise<{ data: T; eTag: string | null }> => {
  if (!response.ok) {
    throw new Error(`Error: '${response.statusText}'`);
  }
  const data = await parseJson<T>(response);
  const eTag = response.headers.get("ETag");
  return { data, eTag };
};

export const fetchWithETag = async <T>(
  endpoint: string,
  queryKey: string,
  eTagStorageKey: string,
): Promise<T> => {
  // Only ask for a 304 when there is something to fall back on. The ETag lives in
  // localStorage and survives a reload, but the query it describes is excluded from
  // persistence (see shouldDehydrateQuery in main.tsx), so on every cold session the two
  // disagreed: the conditional request got a correct 304, found no cached data, and threw
  // — burning a request and a retry on the common path where the catalog is unchanged.
  const cachedData: T | undefined = queryClient.getQueryData([queryKey]);
  const storedETag = cachedData ? localStorage.getItem(eTagStorageKey) : null;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: storedETag ? { "If-None-Match": storedETag } : {},
  });

  if (response.status === 304) {
    if (!cachedData) {
      localStorage.removeItem(eTagStorageKey);
      throw new Error(`No cached data available, ETag removed for ${queryKey}.`);
    }
    return cachedData;
  }

  const { data, eTag } = await handleResponse<T>(response);
  if (eTag) {
    localStorage.setItem(eTagStorageKey, eTag);
  }
  return data;
};
