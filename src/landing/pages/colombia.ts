import { FILMS } from "@/catalogue/films";

import { billing, copy, filmRow, page, programme, stacked, statement, ticker } from "../kit";

const DUSK = { ground: "#431416", ink: "#ffdcd0" };
const TREES = { ground: "#263320", ink: "#e9efd6" };

const players =
  FILMS["son-palenque"].credits.find(({ role }) => role === "With")?.names.split(", ") ?? [];

export default page({
  slug: "colombia",
  name: "Colombia",
  description:
    "A feature improvised on the road with Lulacruza, and two sessions recorded along the way. Films by Vincent Moon.",
  banner: "moon-palenque",
  palette: { ground: "#d9682b", ink: "#1f0d04", accent: "#14323a", accentInk: "#ffffff" },
  parts: [
    stacked({
      kicker: "Three films by Vincent Moon",
      lines: ["Colombia"],
      picture: "moon-palenque",
      actions: [{ watch: "son-palenque" }],
    }),
    copy(
      [
        "Six players in orange along the sea wall, and one in pink out in front. Son Palenque carry the drums and the Creole of San Basilio de Palenque, a village founded by people who escaped slavery.",
      ],
      { size: "lead" },
    ),
    ticker(players, { size: "clamp(1.8rem, 1rem + 3dvw, 4rem)" }),
    filmRow("esperando-el-tsunami", { picture: "moon-dusk", tone: DUSK, flip: true }),
    statement("An album and a film, made at the same time", { tone: DUSK }),
    copy(
      [
        "Lulacruza recorded while Vincent Moon filmed. Neither had a script. What they found along the road decided what came next, for seventy-two minutes.",
      ],
      { tone: DUSK },
    ),
    filmRow("pampei", { picture: "moon-pampei", tone: TREES }),
    billing("son-palenque"),
    programme("Across the water", [
      { name: "Sardinia", note: "3 films", to: "/landing/sardinia" },
      { name: "Vincent Moon", note: "The filmmaker", to: "/landing/vincent-moon" },
    ]),
  ],
});
