// The generics here are return-only parser generics: the caller names the shape it expects from
// an endpoint, and there is no argument to infer it from.
// oxlint-disable typescript/no-unnecessary-type-parameters
import { apiReady } from "@/config/apiReady";

import { AUTH_FAILURE_MESSAGE, type GetAccessTokenSilently } from "./auth";

/** An answer with a failure status. `message` is the server's own wording when it sent any. */
export class ApiError extends Error {
  override readonly name = "ApiError";
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface ApiRequest {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Sent as a JSON body. */
  json?: unknown;
  /** Sent as it is, for uploads: the browser writes the multipart header itself. */
  form?: FormData;
  headers?: Record<string, string>;
  /** Pass it to send the caller's access token; leave it out for public endpoints. */
  getAccessTokenSilently?: GetAccessTokenSilently;
}

/**
 * The single trust boundary between the API and our types.
 *
 * `Response.json()` is typed `any`, and nothing at runtime verifies that a body matches the shape
 * the caller names, so this assertion declares the API contract rather than proving it. It lives
 * here, once, so there is exactly one place to add runtime validation if that is ever wanted.
 */
export const parseJson = async <T>(response: Response): Promise<T> =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the trust boundary, see above
  (await response.json()) as T;

/** Resolves with whatever the API answered. Only a rejected token throws. */
export const apiFetch = async (
  path: string,
  { method = "GET", json, form, headers, getAccessTokenSilently }: ApiRequest = {},
): Promise<Response> => {
  await apiReady();
  const token = await getAccessTokenSilently?.();
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/${path}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(json === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: json === undefined ? form : JSON.stringify(json),
  });
  if (response.status === 401) throw new ApiError(401, AUTH_FAILURE_MESSAGE);
  return response;
};

/** The parsed body of a successful answer; every other status throws an `ApiError`. */
export const apiJson = async <T>(path: string, request?: ApiRequest): Promise<T> => {
  const response = await apiFetch(path, request);
  if (response.ok) return parseJson<T>(response);

  // An error page from a proxy is not JSON, and its parse failure would hide the real status.
  const body = await parseJson<{ message?: string; error?: string }>(response).catch(() => null);
  const status = `${response.status} ${response.statusText}`.trim();
  throw new ApiError(response.status, body?.error ?? body?.message ?? status);
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";
