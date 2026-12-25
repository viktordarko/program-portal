import type { Program } from "@/interfaces";

type Catalogue = Readonly<Record<string, Program>>;

/** Every film a pass, a director or a season leads to, however deep it sits. */
export const filmsWithin = (
  id: string,
  catalogue: Catalogue,
  // A bundle that contained itself would otherwise never end.
  path: readonly string[] = [],
): ReadonlySet<string> => {
  const program = catalogue[id];
  if (!program || path.includes(id)) return new Set();
  if (program.film) return new Set([id]);
  const films = new Set<string>();
  for (const { programId } of program.programs ?? []) {
    for (const film of filmsWithin(programId, catalogue, [...path, id])) films.add(film);
  }
  return films;
};

/** How long a set of films runs, in seconds. */
export const runtimeOf = (filmIds: ReadonlySet<string>, catalogue: Catalogue): number =>
  [...filmIds].reduce((total, id) => total + (catalogue[id]?.film?.runtime ?? 0), 0);

export const isSubset = (some: ReadonlySet<string>, all: ReadonlySet<string>): boolean =>
  [...some].every((id) => all.has(id));
