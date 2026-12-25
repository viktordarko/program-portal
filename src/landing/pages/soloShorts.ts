import { FILMS } from "@/catalogue/films";

import { billing, copy, filmRow, gallery, page, programme, stacked, statement } from "../kit";

const NIGHT = { ground: "#1b0d3a", ink: "#ffd7f0" };
const TEAL = { ground: "#8fd9cf", ink: "#0f2b2a" };

const seconds = FILMS["coffee-run"].runtime + FILMS["daily-dweebs"].runtime;

export default page({
  slug: "solo-shorts",
  name: "Solo shorts",
  description: "Two films directed by Hjalti Hjálmarsson alone. One idea each.",
  banner: "dweebs-dixey",
  palette: { ground: "#ff7a5c", ink: "#26102b", accent: "#26102b", accentInk: "#ffffff" },
  parts: [
    stacked({
      kicker: "Directed by Hjalti Hjálmarsson",
      lines: ["Solo shorts"],
      picture: "dweebs-dixey",
      actions: [{ watch: "daily-dweebs", label: "Watch The Daily Dweebs" }],
    }),
    statement(`Two films, ${Math.floor(seconds / 60)} minutes and ${seconds % 60} seconds`),
    copy([
      "A short this short has no room for a second idea. The Daily Dweebs is about wanting your dinner. Coffee Run is about not wanting to remember. Neither has a line of dialogue you need to understand.",
    ]),
    filmRow("daily-dweebs", { picture: "dweebs-boxes", tone: TEAL }),
    gallery(["dweebs-trike", "dweebs-poster"], TEAL),
    filmRow("coffee-run", {
      picture: "coffee-neon",
      about: "/landing/coffee-run",
      tone: NIGHT,
      flip: true,
    }),
    billing("daily-dweebs"),
    programme("Next door", [
      {
        name: "Co-directed",
        note: "With Colin Levy, with Matthew Luhn",
        to: "/landing/co-directed",
      },
      { name: "Hjalti Hjálmarsson", note: "The director", to: "/landing/hjalti-hjalmarsson" },
    ]),
  ],
});
