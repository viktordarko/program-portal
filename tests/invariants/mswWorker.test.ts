import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * MSW refuses to start when the worker script and the runtime come from different versions, and
 * the failure lands in the browser after deploy: a blank demo, not a red build. `msw/vite` emits
 * the worker from the installed package on every build, which rules that out as long as nothing
 * else puts a copy at the same path. A file in `public/` would.
 */
const fromRoot = (relative: string): string =>
  fileURLToPath(new URL(relative, new URL("../../", import.meta.url)));

describe("mock service worker", () => {
  it("is not committed, so it cannot go stale", () => {
    expect(existsSync(fromRoot("public/mockServiceWorker.js"))).toBe(false);
  });

  it("is emitted by the build", () => {
    expect(readFileSync(fromRoot("vite.config.ts"), "utf8")).toContain(
      'msw({ mode: "worker-only" })',
    );
  });

  it("may fetch every host the pages load from", () => {
    // Once the worker is in charge it fetches the pictures itself, so a host allowed only under
    // img-src or media-src stops loading, and only on the deployed site.
    const policy = readFileSync(fromRoot("netlify.toml"), "utf8");
    const hosts = (directive: string): string[] =>
      new RegExp(`^${directive} (.*);$`, "mu").exec(policy)?.[1]?.match(/https:\S+/gu) ?? [];
    expect(hosts("connect-src")).toEqual(expect.arrayContaining(hosts("media-src")));
    expect(hosts("connect-src")).toContain("https://res.cloudinary.com");
    expect(hosts("img-src")).toContain("https://res.cloudinary.com");
  });
});
