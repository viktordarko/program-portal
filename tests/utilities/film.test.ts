import { describe, expect, it } from "vitest";

import { FILMS } from "@/catalogue/films";
import { CATALOG } from "@/mocks/seed";
import { describeProgram, mayBeAltered, sourceLabel } from "@/utilities/film";
import { matchesSearch } from "@/utilities/search";

const program = (id: string) => {
  const found = CATALOG[id];
  if (!found) throw new Error(`No program called "${id}".`);
  return found;
};

describe("describeProgram", () => {
  it("names the kind of a collection and counts films, not the series in between", () => {
    expect(describeProgram(program("caminandes"), CATALOG)).toBe("Series, 3 films");
    expect(describeProgram(program("vincent-moon"), CATALOG)).toBe("Director, 6 films");
    expect(describeProgram(program("first-open-movies"), CATALOG)).toBe("Season, 3 films");
    expect(describeProgram(program("documentary-pass"), CATALOG)).toMatch(/^Pass, \d+ films$/u);
  });

  it("gives a film its year and its length", () => {
    expect(describeProgram(program("gran-dillama"), CATALOG)).toBe("2013, 2 min");
  });
});

describe("mayBeAltered", () => {
  it("is false only for a no-derivatives film", () => {
    expect(mayBeAltered(FILMS["agent-327"])).toBe(false);
    expect(mayBeAltered(FILMS["coffee-run"])).toBe(true);
    expect(mayBeAltered(FILMS["son-palenque"])).toBe(true);
  });
});

describe("sourceLabel", () => {
  it("names the studio, and nobody else", () => {
    expect(sourceLabel(FILMS["glass-half"])).toBe("Watch it at Blender Studio");
    expect(sourceLabel(FILMS["llama-drama"])).toBe("Watch it free where its makers published it");
  });
});

describe("matchesSearch", () => {
  it("does not mind accents or capitals", () => {
    expect(matchesSearch(program("hjalti-hjalmarsson"), "hjalmarsson")).toBe(true);
    expect(matchesSearch(program("hjalti-hjalmarsson"), "HJÁLMARSSON")).toBe(true);
  });

  it("finds a film by who directed it", () => {
    expect(matchesSearch(program("coffee-run"), "hjalti")).toBe(true);
    expect(matchesSearch(program("coffee-run"), "coffee hjalti")).toBe(true);
    expect(matchesSearch(program("coffee-run"), "coffee moon")).toBe(false);
  });

  it("matches everything when there is nothing to look for", () => {
    expect(matchesSearch(program("sintel"), "")).toBe(true);
  });
});
