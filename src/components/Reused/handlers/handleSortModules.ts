/** `module1-5` is part one and a half: it was added later, between the first and the second. */
const numberOf = (module: string) => Number(module.replaceAll(/[^\d-]/gu, "").replace("-", "."));

/** The parts of a film by number, so that `module10` comes after `module2`. */
export const handleSortModules = (modules: string[]): string[] =>
  modules.toSorted((a, b) => numberOf(a) - numberOf(b));
