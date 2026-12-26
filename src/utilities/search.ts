import type { Program } from "@/interfaces";

/** Lower case and without accents, so "hjalmarsson" finds Hjálmarsson. */
const fold = (text: string): string =>
  text
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Every word of the search has to be in the title or in the name of somebody who directed it. */
export const matchesSearch = ({ name, film }: Program, search: string): boolean => {
  const haystack = fold([name, ...(film?.directors ?? [])].join(" "));
  return fold(search)
    .split(/\s+/u)
    .every((word) => haystack.includes(word));
};
