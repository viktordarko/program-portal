import { describe, expect, it } from "vitest";

import { handleCamelCase } from "@/components/Reused/handlers/handleCamelCase";
import { handleFilterAndSortValidPrograms } from "@/components/Reused/handlers/handleFilterAndSortValidPrograms";
import { handleSortModules } from "@/components/Reused/handlers/handleSortModules";
import { handleSortWithoutThe } from "@/components/Reused/handlers/handleSortWithoutThe";
import type { Program, ProgramsOfCombo } from "@/interfaces";

describe("handleCamelCase", () => {
  it.each([
    ["Welcome Call", "welcomeCall"],
    ["Last Module", "lastModule"],
    ["Module 1", "module1"],
    ["already camel", "alreadyCamel"],
    ["", ""],
  ])("%o -> %o", (input, expected) => {
    expect(handleCamelCase(input)).toBe(expected);
  });

  it("is idempotent, so re-running it over stored keys is safe", () => {
    const once = handleCamelCase("Welcome Call");
    expect(handleCamelCase(once)).toBe(once);
  });
});

describe("handleSortModules", () => {
  it("orders numbered modules numerically, not lexically", () => {
    // "module10" sorts before "module2" as a string; the parsed number must win
    expect(handleSortModules(["module10", "module2", "module1"])).toEqual([
      "module1",
      "module2",
      "module10",
    ]);
  });

  it("floats welcomeCall to the front and sinks lastModule to the back", () => {
    const sorted = handleSortModules(["module2", "lastModule", "welcomeCall", "module1"]);
    expect(sorted[0]).toBe("welcomeCall");
    expect(sorted.at(-1)).toBe("lastModule");
  });

  it("places a module before the bonusCall that shares its number", () => {
    expect(handleSortModules(["bonusCall1", "module1"])).toEqual(["module1", "bonusCall1"]);
  });

  it("reads the dash in decimal module names as a decimal point", () => {
    // getNumber() maps "module1-5" -> 1.5, so it belongs between 1 and 2
    expect(handleSortModules(["module2", "module1-5", "module1"])).toEqual([
      "module1",
      "module1-5",
      "module2",
    ]);
  });

  it("does not mutate its input", () => {
    const input = ["module2", "module1"];
    handleSortModules(input);
    expect(input).toEqual(["module2", "module1"]);
  });

  it("handles an empty list", () => {
    expect(handleSortModules([])).toEqual([]);
  });
});

const sortNames = (names: string[]) =>
  names.map((name) => ({ name })).toSorted(handleSortWithoutThe);

describe("handleSortWithoutThe", () => {
  it('ignores a leading "The " when comparing', () => {
    // "The Library" must file under L, so it sorts after "Alpha" and before "Zenith"
    expect(sortNames(["Zenith", "The Library", "Alpha"]).map((p) => p.name)).toEqual([
      "Alpha",
      "The Library",
      "Zenith",
    ]);
  });

  it("is case-insensitive about the prefix", () => {
    expect(sortNames(["the library", "Alpha"]).map((p) => p.name)).toEqual([
      "Alpha",
      "the library",
    ]);
  });

  it('does not strip "The" when it is not a standalone leading word', () => {
    expect(sortNames(["Therapy", "Alpha"]).map((p) => p.name)).toEqual(["Alpha", "Therapy"]);
  });
});

const buildProgram = (over: Partial<Program> & Pick<Program, "_id" | "name">): Program =>
  ({
    details: undefined,
    registration: undefined,
    videoTrailer: undefined,
    bannerImgSrc: undefined,
    squareImgSrc: undefined,
    posterImgSrc: undefined,
    availability: "Available",
    hideFromPrograms: false,
    ...over,
  }) as Program;

const combo = (...ids: string[]): ProgramsOfCombo[] =>
  ids.map((programId) => ({
    programId,
    expiryDate: "Lifetime Access",
    availability: "Available",
  })) as ProgramsOfCombo[];

const catalog: Record<string, Program> = {
  zenith: buildProgram({ _id: "zenith", name: "Zenith" }),
  library: buildProgram({ _id: "library", name: "The Library" }),
  alpha: buildProgram({ _id: "alpha", name: "Alpha" }),
  gone: buildProgram({ _id: "gone", name: "Gone", availability: "Unavailable" }),
  emptyCombo: buildProgram({ _id: "emptyCombo", name: "Empty Combo", programs: [] }),
};

describe("handleFilterAndSortValidPrograms", () => {
  it('returns programs sorted by name, ignoring a leading "The "', () => {
    const result = handleFilterAndSortValidPrograms(catalog, combo("zenith", "library", "alpha"));
    expect(Object.keys(result)).toEqual(["alpha", "library", "zenith"]);
  });

  it("drops Unavailable programs", () => {
    const result = handleFilterAndSortValidPrograms(catalog, combo("alpha", "gone"));
    expect(Object.keys(result)).toEqual(["alpha"]);
  });

  it("drops a combo that contains no programs", () => {
    const result = handleFilterAndSortValidPrograms(catalog, combo("alpha", "emptyCombo"));
    expect(Object.keys(result)).toEqual(["alpha"]);
  });

  it("skips ids that are not in the catalog rather than emitting holes", () => {
    const result = handleFilterAndSortValidPrograms(catalog, combo("alpha", "does-not-exist"));
    expect(Object.keys(result)).toEqual(["alpha"]);
  });

  it.each([
    ["no programs to filter", {} as never, combo()],
    ["an empty catalog", {}, combo("alpha")],
  ])("returns {} given %s", (_label, allPrograms, toFilter) => {
    expect(
      handleFilterAndSortValidPrograms(allPrograms as Record<string, Program>, toFilter),
    ).toEqual({});
  });
});
