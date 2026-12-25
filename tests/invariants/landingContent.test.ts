import type { LandingPageElement } from "@viktordarko/fullmode-renderer";
import { describe, expect, it } from "vitest";

import { FILM_BY_ID } from "@/catalogue/films";
import { PICTURES } from "@/catalogue/pictures";
import { isLandingSlug, LANDING_SLUGS, loadLandingPage } from "@/landing/pages";
import { CATALOG } from "@/mocks/seed";

import { contrast, READABLE } from "../fixtures/contrast";

/**
 * The landing pages are data, so most of what can go wrong in one is invisible to the compiler: a
 * link to a page that does not exist, a button that starts a film nobody can play, words nobody can
 * read on the colour behind them. These are the checks that would catch it.
 */

/** Every element type the installed renderer knows how to draw. The compiler checks the list. */
const ELEMENT_TYPES: Record<LandingPageElement["type"], true> = {
  image: true,
  text: true,
  imageWithButton: true,
  imageWithButtons: true,
  link: true,
  button: true,
  video: true,
  videoV2: true,
  glowingTitle: true,
  marquee: true,
  coverflow: true,
  cards: true,
  coreProgram: true,
  imageGallery: true,
  separator: true,
  countdownTimer: true,
};

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null;

/** Every object in a document, however deep. */
const objectsIn = (value: unknown): Json[] => {
  if (Array.isArray(value)) return value.flatMap((item) => objectsIn(item));
  if (!isObject(value)) return [];
  return [value, ...Object.values(value).flatMap((item) => objectsIn(item))];
};

const valuesOf = (document: unknown, key: string): string[] =>
  objectsIn(document)
    .map((object) => object[key])
    .filter((value): value is string => typeof value === "string");

const documents = await Promise.all(
  LANDING_SLUGS.map(async (slug) => ({ slug, data: await loadLandingPage(slug) })),
);

describe.each(documents)("landing page $slug", ({ slug, data }) => {
  it("introduces itself", () => {
    expect(data._id).toBe(slug);
    expect(data.programName).toBe(CATALOG[slug]?.name);
    expect(data.description.length).toBeGreaterThan(40);
    // Longer than this and a search result cuts it.
    expect(data.description.length).toBeLessThanOrEqual(160);
    // Tri-state in the renderer: `undefined` draws nothing at all.
    expect(data.desktopCompatible).toBe(true);
  });

  it("is plain data, as a CMS would store it", () => {
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
  });

  it.each([
    ["moving", data.structure],
    ["quiet", data.quietStructure ?? data.structure],
  ])("puts the %s version in order, in elements the renderer has", (_, structure) => {
    expect(structure.length).toBeGreaterThan(5);
    const places = structure.map(({ section, partNumber }) => `${section}#${partNumber}`);
    expect(new Set(places).size).toBe(places.length);
    for (const { type } of structure) expect(ELEMENT_TYPES).toHaveProperty(type);
  });

  it("links to pages this app serves", () => {
    const links = [...valuesOf(data, "link"), ...valuesOf(data, "linkTo")];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      if (link.startsWith("https://")) continue;
      const [, first, second, ...rest] = link.split("/");
      expect(rest, link).toEqual([]);
      if (first === "landing" && second) expect(isLandingSlug(second), link).toBe(true);
      else if (first === "program") expect(CATALOG, link).toHaveProperty([second ?? ""]);
      else expect(["/landing", "/memberships", "/about", "/enter"], link).toContain(link);
    }
  });

  it("starts only films there are to play", () => {
    const watched = objectsIn(data)
      .filter(({ kind }) => kind === "appAction")
      .map(({ value }) => String(value));
    for (const id of watched) expect(FILM_BY_ID[id]?.parts.length, id).toBeGreaterThan(0);
  });

  it("describes every picture", () => {
    const described = new Set<string>(Object.values(PICTURES).map(({ alt }) => alt));
    for (const alt of valuesOf(data, "altText")) expect(described, alt).toContain(alt);
  });

  it("can be read: every colour of ink stands out from the one behind it", () => {
    const styling: Json = isObject(data.pageStyling) ? data.pageStyling : {};
    const resolve = (colour: unknown): string | null => {
      const text = String(colour);
      const [, variable] = /^var\((--[\w-]+)\)$/u.exec(text) ?? [];
      const found = variable ? String(styling[variable]) : text;
      return /^#[\da-f]{6}$/iu.test(found) ? found : null;
    };

    const pairs = objectsIn({ data }).flatMap(({ background, color }) => {
      const [ground, ink] = [resolve(background), resolve(color)];
      return ground && ink ? [{ ground, ink }] : [];
    });
    expect(pairs.length).toBeGreaterThan(3);
    for (const { ground, ink } of pairs) {
      expect(contrast(ground, ink), `${ink} on ${ground}`).toBeGreaterThanOrEqual(READABLE);
    }
  });
});

describe("the landing pages together", () => {
  it("cover every page the catalogue points at", () => {
    const pointedAt = Object.values(CATALOG).flatMap(({ details }) =>
      details?.startsWith("/landing/") ? [details.replace("/landing/", "")] : [],
    );
    for (const slug of pointedAt) expect(isLandingSlug(slug), slug).toBe(true);
    // And no page is left without a way in.
    expect(new Set(pointedAt)).toEqual(new Set(LANDING_SLUGS));
  });

  it("each describe themselves in their own words", () => {
    const descriptions = documents.map(({ data }) => data.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
