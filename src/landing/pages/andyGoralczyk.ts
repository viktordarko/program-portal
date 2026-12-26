import { DIRECTORS } from "@/catalogue/directors";
import { FILM_BY_ID, FILM_IDS } from "@/catalogue/films";

import { copy, filmRow, page, programme, split, statement, ticker } from "../kit";

const GOLD = { ground: "#1c0f22", ink: "#ffe3a3" };
const RIDGE = { ground: "#142b4d", ink: "#e4eefc" };

/** Every film in the catalogue whose credits name Andy Goralczyk as art director. */
const artDirected = FILM_IDS.flatMap((id) => {
  const film = FILM_BY_ID[id];
  const isHere = film?.credits.some(
    ({ role, names }) => role === "Art director" && names.includes("Andy Goralczyk"),
  );
  return film && isHere ? [film.title] : [];
});

export default page({
  slug: "andy-goralczyk",
  name: "Andy Goralczyk",
  description:
    "Art director at Blender Studio, and the writer and director of Spring and Singularity.",
  banner: "spring-spirit",
  palette: DIRECTORS["andy-goralczyk"].palette,
  parts: [
    split({
      kicker: "Director and art director",
      lines: ["Andy", "Goralczyk"],
      intro:
        "The art director at Blender Studio, with a hand in most of the animation shown here. Spring was written and directed alone, and draws on a childhood in the mountains of Germany.",
      picture: "spring-spirit",
      actions: [{ watch: "spring" }, { to: "/landing/spring", label: "About Spring" }],
    }),
    filmRow("spring", { picture: "spring-ridge", about: "/landing/spring", tone: RIDGE }),
    statement("You have seen this work before"),
    copy([
      "An art director decides what a film looks like before anybody animates it: the colours, the shape of a tree, how old a wall should be. These are the films in the festival that Andy Goralczyk art directed.",
    ]),
    ticker(artDirected),
    filmRow("singularity", {
      picture: "singularity-gold",
      note: "2026, coming soon",
      text: "Something vast swallows the icy home of a small space creature. The film is painted in watercolour strokes, and has not been released on Vimeo yet. For now it plays at Blender Studio.",
      tone: GOLD,
      flip: true,
    }),
    programme("From here", [
      { name: "Spring", note: "The film", to: "/landing/spring" },
      { name: "The first open movies", note: "Two of the three", to: "/landing/first-open-movies" },
      { name: "Pablo Vazquez", note: "Who lit Spring", to: "/landing/pablo-vazquez" },
    ]),
  ],
});
