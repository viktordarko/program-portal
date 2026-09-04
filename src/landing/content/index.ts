import { expandMedia } from "@/config/cloudinary";

import type { LandingPageData } from "../types";

/**
 * The landing pages this app can render, each behind a dynamic import so a page document
 * only reaches the browser when someone opens it.
 *
 * The documents are local files, so there is no service to run. Media
 * URLs carry a `{{CDN}}` placeholder that `expandMedia` resolves against the configured
 * Cloudinary cloud.
 */
export const LANDING_SLUGS = ["program-a", "tier-3"] as const;

export type LandingSlug = (typeof LANDING_SLUGS)[number];

/** Typed by `LandingSlug`, so the list above and the imports below cannot drift apart. */
const LANDING_CONTENT: Record<LandingSlug, () => Promise<{ default: unknown }>> = {
  "program-a": () => import("./program-a.json"),
  "tier-3": () => import("./tier-3.json"),
};

export const isLandingSlug = (slug: string | undefined): slug is LandingSlug =>
  slug !== undefined && slug in LANDING_CONTENT;

/**
 * A partial document still renders: the renderer treats `desktopCompatible` as tri-state and
 * blanks the page on `undefined`, so the defaults below are what keep a document missing the
 * key from rendering nothing at all.
 */
const withDefaults = (data: LandingPageData): LandingPageData => ({
  ...data,
  desktopCompatible: data.desktopCompatible ?? false,
  noGradient: data.noGradient ?? false,
  structure: data.structure ?? [],
});

export const loadLandingContent = async (slug: LandingSlug): Promise<LandingPageData> => {
  const loaded = await LANDING_CONTENT[slug]();
  // JSON widens every string literal, so TypeScript cannot see the element unions the renderer
  // declares. `tests/invariants/landingContent.test.ts` is what actually checks these documents.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- validated by the invariant test
  return withDefaults(expandMedia(loaded.default as LandingPageData));
};
