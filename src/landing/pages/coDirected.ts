import { FILMS } from "@/catalogue/films";

import { billing, copy, filmRow, page, programme, stacked, statement, title, whole } from "../kit";

const FOREST = { ground: "#17351c", ink: "#e6f5cf" };
const SHOP = { ground: "#1d1210", ink: "#ffe3cc" };

export default page({
  slug: "co-directed",
  name: "Co-directed",
  description:
    "Agent 327: Operation Barbershop and Sprite Fright. Two films by Hjalti Hjálmarsson and somebody else.",
  banner: "sprite-teens",
  palette: { ground: "#b3141b", ink: "#fff3e6", accent: "#ffd23f", accentInk: "#3a0508" },
  parts: [
    stacked({
      kicker: "Hjalti Hjálmarsson and company",
      lines: ["Two in the chair"],
      picture: "sprite-teens",
      actions: [{ watch: "agent-327", label: "Watch Agent 327" }, { watch: "sprite-fright" }],
      place: "bottom",
    }),
    copy(
      [
        "Two films with two directors each. One is a spy comedy made with Colin Levy, the other a horror made with Matthew Luhn, who spent about twenty years at Pixar first.",
      ],
      { size: "lead" },
    ),
    title(["Agent 327"], { tone: SHOP, kicker: "With Colin Levy, 2017" }),
    whole("agent-chair", { tone: SHOP, actions: [{ watch: "agent-327", label: "Take a seat" }] }),
    copy(
      [
        FILMS["agent-327"].synopsis,
        "Martin Lodewijk's comics have followed the agent since the 1960s.",
      ],
      {
        tone: SHOP,
      },
    ),
    whole("agent-cabinets", { tone: SHOP }),
    billing("agent-327", SHOP),
    filmRow("sprite-fright", {
      picture: "sprite-log",
      note: "With Matthew Luhn, 2021",
      about: "/landing/sprite-fright",
      tone: FOREST,
      flip: true,
    }),
    statement("One premiere, one confirmed seat"),
    copy(
      [
        "Sprite Fright is the one premiere in the festival. A pass gets you to the door, and a confirmed seat opens it.",
      ],
      { actions: [{ to: "/landing/sprite-fright", label: "How the premiere works" }] },
    ),
    programme("The other names on the chair", [
      { name: "Colin Levy", note: "Sintel, Agent 327", to: "/landing/colin-levy" },
      { name: "Hjalti Hjálmarsson", note: "On both", to: "/landing/hjalti-hjalmarsson" },
    ]),
  ],
});
