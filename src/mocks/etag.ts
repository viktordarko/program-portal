/**
 * The catalog routes answered with an `ETag` (an md5 of the JSON body, quoted) and a `304`
 * when `If-None-Match` carried it back, which is what `fetchWithETag` in the app expects.
 * FNV-1a is enough here: the tag only has to change when the body does.
 */
export const etagFor = (body: unknown): string => {
  const text = JSON.stringify(body) ?? "";
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.codePointAt(index) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `"${hash.toString(16).padStart(8, "0")}"`;
};

export const isNotModified = (request: Request, etag: string): boolean =>
  (request.headers.get("If-None-Match") ?? "")
    .split(",")
    .map((candidate) => candidate.trim())
    .includes(etag);
