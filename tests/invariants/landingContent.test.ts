import { describe, expect, it } from "vitest";

import { type LandingSlug, LANDING_SLUGS, loadLandingContent } from "@/landing/content";
import { loadSignUpData, loadTestimonials } from "@/landing/data";

/**
 * The landing pages are data, not code, so nothing the compiler does can protect them: a typo in
 * an element `type` or a missing `desktopCompatible` reaches the renderer as a blank page rather
 * than as a build error. These are the checks that would have caught that.
 */

/** Every element type the installed renderer knows how to draw. */
const ELEMENT_TYPES = new Set([
  "image",
  "text",
  "imageWithButton",
  "imageWithButtons",
  "link",
  "button",
  "video",
  "videoV2",
  "glowingTitle",
  "marquee",
  "coverflow",
  "cards",
  "coreProgram",
  "imageGallery",
  "separator",
  "countdownTimer",
]);

const documents = await Promise.all(
  LANDING_SLUGS.map(async (slug) => [slug, await loadLandingContent(slug)] as const),
);

describe.each(documents)("landing document %s", (slug: LandingSlug, data) => {
  it("carries the fields the renderer reads", () => {
    expect(data._id).toBe(slug);
    expect(data.programName).toBeTruthy();
    expect(data.bannerImg).toBeTruthy();
    // Tri-state in the renderer: `undefined` draws nothing at all.
    expect(typeof data.desktopCompatible).toBe("boolean");
    expect(typeof data.noGradient).toBe("boolean");
    expect(data.structure.length).toBeGreaterThan(0);
  });

  it("uses only element types this renderer version implements", () => {
    for (const element of data.structure) {
      expect(ELEMENT_TYPES, `unknown element type "${element.type}"`).toContain(element.type);
      expect(element.section).toBeTruthy();
      expect(typeof element.partNumber).toBe("number");
    }
  });

  it("orders each section's parts without duplicates", () => {
    const seen = new Set<string>();
    for (const { section, partNumber } of data.structure) {
      const key = `${section}#${partNumber}`;
      expect(seen, `duplicate ${key}`).not.toContain(key);
      seen.add(key);
    }
  });

  it("resolves every media URL through the configured cloud", () => {
    const media = JSON.stringify(data).match(/https?:\/\/[^"]+/gu) ?? [];
    for (const url of media) {
      expect(url, `${url} was not expanded`).not.toContain("{{CDN}}");
    }
    // A leftover placeholder is the failure mode that matters; an unset cloud name in CI
    // leaves the origin empty, which is fine here.
    expect(JSON.stringify(data)).not.toContain("{{CDN}}");
  });

  it("links only to routes this app serves", () => {
    const links = data.structure.flatMap((element) => {
      const candidates: unknown[] = [];
      if ("link" in element) candidates.push(element.link);
      if ("linkTo" in element) candidates.push(element.linkTo);
      if ("programs" in element) {
        candidates.push(...element.programs.map((program) => program.link));
      }
      if ("onEndLink" in element) candidates.push(element.onEndLink);
      return candidates.filter((value): value is string => typeof value === "string");
    });

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      // In-app only: the demo pages never link outside this site.
      expect(link, `${link} is not an in-app route`).toMatch(
        /^\/(?:landing|memberships|shop|about|myprograms|contact)(?:[/?#]|$)/u,
      );
    }
  });
});

describe("signup documents", () => {
  it.each(["default", ...LANDING_SLUGS])("%s has what the form renders", async (slug) => {
    const data = await loadSignUpData(slug);
    expect(data.name).toBeTruthy();
    expect(data.images).toBeTruthy();
    expect(JSON.stringify(data)).not.toContain("{{CDN}}");
  });

  it("falls back to the default document for an unknown id", async () => {
    const fallback = await loadSignUpData("no-such-page");
    expect(fallback).toEqual(await loadSignUpData("default"));
    expect(await loadSignUpData(null)).toEqual(fallback);
  });
});

describe("testimonial documents", () => {
  it("carries a gallery the Swiper can render", async () => {
    const data = await loadTestimonials("program-a");
    expect(data.programName).toBeTruthy();
    expect(data.testimonials.length).toBeGreaterThan(1);
    for (const { source } of data.testimonials) {
      expect(source).toBeTruthy();
      expect(source).not.toContain("{{CDN}}");
    }
  });
});
