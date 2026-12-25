import type { ValidProgram } from "./programProcessing";

export type FilmAccess =
  | { state: "open"; watchLink: string }
  | { state: "soon" }
  | { state: "ended" }
  | { state: "none" };

/**
 * What a member can do with a film right now, from the engine's own answer.
 *
 * The watch route needs the chain of passes and bundles the film was reached through
 * (`?combo=series,director,pass`), and only the engine knows which chain grants access. Building
 * the link here means `/program/:id` and `/play/:id` work as plain permalinks, without a chain in
 * the URL that would go stale the day a pass changes.
 */
export const filmAccess = (film: ValidProgram | undefined): FilmAccess => {
  // "Unavailable" covers both a premiere not yet opened to this member and a film added to a pass
  // after it lapsed. Neither is theirs to watch, and neither has ended.
  if (!film || film.availability === "Unavailable" || film.availability === "Pending") {
    return { state: "none" };
  }
  if (film.availability === "Coming Soon") return { state: "soon" };
  if (film.isExpired) return { state: "ended" };

  const chain = film.isIncludedOnCombo?.join(",");
  return {
    state: "open",
    watchLink: `/program/watch/${film._id}${chain ? `?combo=${chain}` : ""}`,
  };
};
