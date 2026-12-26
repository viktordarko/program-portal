import { describe, expect, it } from "vitest";

import { FILM_BY_ID, FILM_IDS } from "@/catalogue/films";
import { PICTURES } from "@/catalogue/pictures";
import { CATALOG } from "@/mocks/seed";

import { CARDS, POSTERS, STILLS } from "../../scripts/assets/stills.mjs";

/**
 * The site and the script that builds its pictures each keep a list. A name in one and not in the
 * other is a hole in a page, and nobody would see it before the upload.
 */
interface Still {
  from: string;
  by: string;
  licence: string;
  whole?: boolean;
}
const stills: Record<string, Still> = STILLS;
const posters: Record<string, { still: string; ground?: string }> = POSTERS;
const pictures: Record<string, { alt: string; width: number; whole?: true }> = PICTURES;

describe("pictures", () => {
  it("are the same ones on the site and in the script", () => {
    expect(new Set(Object.keys(pictures))).toEqual(new Set(Object.keys(stills)));
  });

  it("each keep their source and their licence", () => {
    for (const [name, { from, by, licence }] of Object.entries(stills)) {
      expect(from, name).toMatch(/^https:\/\//u);
      expect(by, name).toBeTruthy();
      expect(licence, name).toMatch(/^CC BY/u);
    }
  });

  it("are described for somebody who cannot see them", () => {
    for (const [name, { alt }] of Object.entries(pictures)) {
      expect(alt.length, name).toBeGreaterThanOrEqual(15);
      expect(alt, name).not.toMatch(/^(?:an? )?(?:image|picture|photo) of/iu);
    }
  });

  it("are never cropped where the licence forbids changing them", () => {
    for (const [name, { licence, whole }] of Object.entries(stills)) {
      const locked = licence.includes("ND");
      expect(whole === true, name).toBe(locked);
      expect(pictures[name]?.whole === true, name).toBe(locked);
    }
    for (const [film, { still, ground }] of Object.entries(posters)) {
      if (stills[still]?.whole) expect(ground, film).toBeTruthy();
    }
  });

  it("only differ from their film's licence where that is known", () => {
    // Read from each picture's own page. A new line here is a licence somebody has to look at.
    const known = {
      "gran-dillama": ["CC BY 4.0"],
      "agent-327": ["CC BY-ND 4.0"],
      spring: ["CC BY-SA 4.0"],
      "elephants-dream": ["CC BY 4.0"],
      "glass-half": ["CC BY 4.0"],
    };
    const cards: Record<string, string> = CARDS;
    const differing: Record<string, string[]> = {};
    for (const [id, film] of Object.entries(FILM_BY_ID)) {
      const licences = [cards[id], posters[id]?.still].flatMap((name) =>
        name ? (stills[name]?.licence ?? "none") : "none",
      );
      const others = new Set(licences.filter((licence) => licence !== film?.licence.name));
      if (others.size > 0) differing[id] = [...others];
    }
    expect(differing).toEqual(known);
  });

  it("cover every card and every poster", () => {
    expect(new Set(Object.keys(CARDS))).toEqual(new Set(Object.keys(CATALOG)));
    expect(new Set(Object.keys(posters))).toEqual(new Set<string>(FILM_IDS));
    for (const name of [...Object.values(CARDS), ...Object.values(posters).map((p) => p.still)]) {
      expect(stills).toHaveProperty([name]);
    }
    expect(Object.keys(FILM_BY_ID)).toHaveLength(FILM_IDS.length);
  });
});
