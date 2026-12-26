import type { FilmDetails, Program } from "@/interfaces";

import { filmsWithin } from "./catalogueTree";

/** `7 min`, `1 h 22 min`, `48 sec`. Rounded the way a cinema listing rounds. */
export const formatRuntime = (seconds: number): string => {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest === 0 ? `${Math.floor(minutes / 60)} h` : `${Math.floor(minutes / 60)} h ${rest} min`;
};

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

export const formatDirectors = ({ directors }: FilmDetails): string => listFormat.format(directors);

const KINDS = { director: "Director", series: "Series", season: "Season" } as const;

/** The line under a title: what it is, before you open it. */
export const describeProgram = (
  program: Program,
  catalogue: Readonly<Record<string, Program>>,
): string => {
  const { _id, film, collection, isMembership } = program;
  if (film) return `${film.year}, ${formatRuntime(film.runtime)}`;
  const films = filmsWithin(_id, catalogue).size;
  if (films === 0) return "";
  const count = films === 1 ? "1 film" : `${films} films`;
  const kind = collection ? KINDS[collection] : isMembership ? "Pass" : null;
  return kind ? `${kind}, ${count}` : count;
};

/** A no-derivatives film may be shown but not changed, and a blurred still is a changed one. */
export const mayBeAltered = ({ licence }: FilmDetails): boolean =>
  !/\/by(?:-nc)?-nd\//u.test(licence.url);

const BLENDER_STUDIO = "https://studio.blender.org/";

/** Every film here is free to watch where it came from, whatever the passes on this site say. */
export const sourceLabel = ({ source }: FilmDetails): string =>
  source.startsWith(BLENDER_STUDIO)
    ? "Watch it at Blender Studio"
    : "Watch it free where its makers published it";
