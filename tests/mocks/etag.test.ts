import { describe, expect, it } from "vitest";

import { etagFor, isNotModified } from "@/mocks/etag";

const request = (value?: string) =>
  new Request("http://demo.test/api/get-all-programs-and-featured", {
    headers: value ? { "If-None-Match": value } : {},
  });

describe("etag", () => {
  it("is quoted, stable for equal bodies and different for changed ones", () => {
    const tag = etagFor({ a: 1, b: [1, 2] });
    expect(tag).toMatch(/^"[0-9a-f]{8}"$/u);
    expect(etagFor({ a: 1, b: [1, 2] })).toBe(tag);
    expect(etagFor({ a: 1, b: [1, 3] })).not.toBe(tag);
  });

  it("matches If-None-Match lists as well as a single tag", () => {
    const tag = etagFor("x");
    expect(isNotModified(request(tag), tag)).toBe(true);
    expect(isNotModified(request(`"other", ${tag}`), tag)).toBe(true);
    expect(isNotModified(request('"other"'), tag)).toBe(false);
    expect(isNotModified(request(), tag)).toBe(false);
  });
});
