import { ApiError, apiFetch, parseJson } from "@/utilities/api";
import { queryClient } from "@/utilities/queryClient";

/** A conditional GET for the public catalogue: a 304 answers from the query cache. */
// oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- see utilities/api.ts
export const fetchWithETag = async <T>(
  path: string,
  queryKey: string,
  eTagStorageKey: string,
): Promise<T> => {
  // Only ask for a 304 when there is something to fall back on. The ETag lives in localStorage
  // and survives a reload; the query it describes does not. On a cold session the conditional
  // request got a correct 304, found no cached data, and threw.
  const cachedData: T | undefined = queryClient.getQueryData([queryKey]);
  const storedETag = cachedData ? localStorage.getItem(eTagStorageKey) : null;

  const response = await apiFetch(path, {
    headers: storedETag ? { "If-None-Match": storedETag } : {},
  });

  if (response.status === 304) {
    if (!cachedData) {
      localStorage.removeItem(eTagStorageKey);
      throw new Error(`No cached data available, ETag removed for ${queryKey}.`);
    }
    return cachedData;
  }
  if (!response.ok) throw new ApiError(response.status, response.statusText);

  const eTag = response.headers.get("ETag");
  if (eTag) localStorage.setItem(eTagStorageKey, eTag);
  return parseJson<T>(response);
};
