import { billing, copy, filmRow, over, page, programme, statement } from "../kit";

const FIELD = { ground: "#3a3a22", ink: "#f0ecd2" };
const CLAY = { ground: "#a34420", ink: "#fff1e4" };

export default page({
  slug: "sardinia",
  name: "Sardinia",
  description:
    "Reed pipes, a prepared guitar and a shouted game of numbers. Three films by Vincent Moon.",
  banner: "moon-putzu",
  palette: { ground: "#15110d", ink: "#ecd9bd", accent: "#b24f27", accentInk: "#ffffff" },
  parts: [
    over({
      kicker: "Three films by Vincent Moon",
      lines: ["Sardinia"],
      picture: "moon-putzu",
      measureDesktop: "min(64dvw, 130svh)",
      actions: [{ watch: "mezzo-morra" }],
    }),
    copy(
      [
        "The launeddas are three reeds and one breath that never stops. The players keep it going by filling their cheeks, so a tune has no gaps in it anywhere.",
      ],
      { size: "lead" },
    ),
    filmRow("mezzo-morra", { picture: "moon-morra", tone: CLAY }),
    statement("Morra: throw a hand, shout the total, be quicker than everybody else", {
      alone: true,
    }),
    filmRow("paolo-angeli", { picture: "moon-angeli", tone: FIELD, flip: true }),
    filmRow("andrea-pisu", { picture: "moon-pisu" }),
    copy([
      "These three are on loan. They leave the festival before your pass does, and your films page always shows the day.",
    ]),
    billing("mezzo-morra"),
    programme("Back on the road", [
      { name: "Colombia", note: "3 films", to: "/landing/colombia" },
      { name: "Vincent Moon", note: "The filmmaker", to: "/landing/vincent-moon" },
    ]),
  ],
});
