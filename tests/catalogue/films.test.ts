import { describe, expect, it } from "vitest";

import { COLLECTION_BY_ID } from "@/catalogue/collections";
import { DIRECTOR_IDS, DIRECTORS } from "@/catalogue/directors";
import { FILM_BY_ID, FILM_IDS } from "@/catalogue/films";
import { MEMBERSHIP_TIERS } from "@/config/membershipTiers";
import { CATALOG, CATALOG_PUBLIC, FEATURED, SEED_CUSTOM_EXPIRY, SEED_GRANTS } from "@/mocks/seed";
import { filmsWithin, isSubset, runtimeOf } from "@/utilities/catalogueTree";

import { contrast, READABLE } from "../fixtures/contrast";

/** The films are other people's work, shown on their terms. None ships without saying whose. */
describe.each(FILM_IDS)("film %s", (id) => {
  const film = FILM_BY_ID[id];
  if (!film) throw new Error(`No film called ${id}`);

  it("says who made it, and on what terms it may be shown", () => {
    expect(film.licence.name).toMatch(/^CC BY(?:-NC)?(?:-SA|-ND)? \d\.\d$/u);
    expect(film.licence.url).toMatch(
      /^https:\/\/creativecommons\.org\/licenses\/[a-z-]+\/\d\.\d\/$/u,
    );
    expect(film.attribution).toBeTruthy();
    expect(film.source).toMatch(/^https:\/\//u);
    expect(film.directors.length).toBeGreaterThan(0);
    expect(film.credits.length).toBeGreaterThan(0);
  });

  it("can be played from Vimeo, or says it is still to come", () => {
    if (film.parts.length === 0) {
      expect(CATALOG[id]?.availability).toBe("Coming Soon");
      return;
    }
    for (const { name, vimeo } of film.parts) {
      expect(name).toBeTruthy();
      expect(vimeo).toMatch(/^\d{6,}$/u);
    }
    expect(film.runtime).toBeGreaterThan(0);
  });

  it("can be reached from a director or a season", () => {
    const parents = Object.values(CATALOG).filter(({ programs }) =>
      programs?.some(({ programId }) => programId === id),
    );
    expect(parents.length).toBeGreaterThan(0);
  });
});

describe("the programme", () => {
  it("lists nothing that does not exist", () => {
    for (const { _id, programs = [] } of Object.values(CATALOG)) {
      for (const { programId } of programs) {
        expect(CATALOG, `${_id} → ${programId}`).toHaveProperty([programId]);
      }
    }
    for (const id of [...Object.keys(SEED_GRANTS), ...Object.keys(SEED_CUSTOM_EXPIRY)]) {
      expect(CATALOG).toHaveProperty([id]);
    }
    for (const id of Object.values(FEATURED)) expect(FILM_BY_ID).toHaveProperty([id]);
  });

  it("never leads back to itself", () => {
    // The profile walks the whole tree without a guard (docs/ACCESS_RULES.md, "Known limits").
    const visit = (id: string, path: readonly string[]): void => {
      expect(path, [...path, id].join(" → ")).not.toContain(id);
      for (const { programId } of CATALOG[id]?.programs ?? []) visit(programId, [...path, id]);
    };
    for (const id of Object.keys(CATALOG)) visit(id, []);
  });

  it("has a use for every collection it describes", () => {
    expect(Object.keys(COLLECTION_BY_ID).filter((id) => !CATALOG[id]?.programs?.length)).toEqual(
      [],
    );
  });

  it("gives every director a page, a picture and colours that can be read", () => {
    for (const id of DIRECTOR_IDS) {
      expect(CATALOG[id]?.collection).toBe("director");
      const { ground, ink, accent, accentInk } = DIRECTORS[id].palette;
      expect(contrast(ground, ink), id).toBeGreaterThanOrEqual(READABLE);
      expect(contrast(accent, accentInk), id).toBeGreaterThanOrEqual(READABLE);
    }
  });

  it("keeps the playable modules out of the public catalogue", () => {
    for (const program of CATALOG_PUBLIC) expect(program).not.toHaveProperty("modules");
  });
});

const opens = (id: string) => filmsWithin(id, CATALOG);

describe("the passes", () => {
  it("are the ones the ladder prices", () => {
    const passes = Object.values(CATALOG).filter(({ isMembership }) => isMembership);
    expect(new Set(passes.map(({ _id }) => _id))).toEqual(
      new Set(MEMBERSHIP_TIERS.map(({ id }) => id)),
    );
    for (const { id, name } of MEMBERSHIP_TIERS) expect(CATALOG[id]?.name).toBe(name);
  });

  it("nest: a higher pass opens all that a lower one does, and more", () => {
    const ladder = ["matinee-pass", "weekend-pass", "festival-pass"];
    for (const [index, id] of ladder.entries()) {
      const above = ladder[index + 1];
      if (!above) continue;
      expect(isSubset(opens(id), opens(above)), `${id} in ${above}`).toBe(true);
      expect(opens(above).size).toBeGreaterThan(opens(id).size);
    }
  });

  it("leave only what the Festival Pass does not cover out of it", () => {
    const missing = FILM_IDS.filter((id) => !opens("festival-pass").has(id));
    // Both belong to the season the visitor holds an ended ticket for.
    expect(missing).toEqual(["glass-half", "hero"]);
  });

  it("are printed in ink that can be read", () => {
    for (const { id, color, ink } of MEMBERSHIP_TIERS) {
      expect(contrast(color, ink), id).toBeGreaterThanOrEqual(READABLE);
    }
  });
});

describe("filmsWithin", () => {
  it("finds films at any depth, each of them once", () => {
    expect([...filmsWithin("vincent-moon", CATALOG)]).toHaveLength(6);
    // Lighting Spring is reached through two directors.
    expect(filmsWithin("festival-pass", CATALOG).has("lighting-spring")).toBe(true);
    expect([...filmsWithin("sintel", CATALOG)]).toEqual(["sintel"]);
  });

  it("survives a collection that contains itself, or one that is missing", () => {
    const { caminandes } = CATALOG;
    if (!caminandes) throw new Error("the seed no longer has caminandes");
    const link = { expiryDate: "same", availability: "Available" } as const;
    const looped = {
      ...CATALOG,
      caminandes: { ...caminandes, programs: [{ ...link, programId: "caminandes" }] },
    };
    expect(filmsWithin("caminandes", looped).size).toBe(0);
    expect(filmsWithin("no-such-thing", CATALOG).size).toBe(0);
  });

  it("adds up the running time", () => {
    const films = filmsWithin("caminandes", CATALOG);
    expect(runtimeOf(films, CATALOG)).toBe(90 + 146 + 150);
  });
});
