import { FILMS } from "@/catalogue/films";

import { billing, element, copy, page, programme, stacked, ticker, wide } from "../kit";

const PARK = { ground: "#a5ecdc", ink: "#0f2b35" };

export default page({
  slug: "coffee-run",
  name: "Coffee Run",
  description: "Fuelled by caffeine, a woman sprints through the memories of a finished love.",
  banner: "coffee-neon",
  palette: { ground: "#1b0d3a", ink: "#ffd7f0", accent: "#ff4fae", accentInk: "#1b0d3a" },
  parts: [
    // The film's own neon sign is in the picture, so the title says something else.
    stacked({
      kicker: "Coffee Run, a film by Hjalti Hjálmarsson, 2020",
      lines: ["No looking back"],
      picture: "coffee-neon",
      actions: [{ watch: "coffee-run" }],
    }),
    ticker(["Left to right", "No brakes", "One more cup"], {
      size: "clamp(3rem, 1.5rem + 7dvw, 8rem)",
    }),
    copy([FILMS["coffee-run"].synopsis], { size: "lead" }),
    [
      element("glowingTitle", {
        text: "Every room is a memory",
        additionalStyle: {
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2.4rem, 1.4rem + 4.4dvw, 6rem)",
          fontWeight: 900,
          lineHeight: 0.9,
          textTransform: "uppercase",
          margin: "2rem 1rem 4rem",
        },
      }),
    ],
    wide("coffee-date", { ratioDesktop: "1920 / 620" }),
    wide("coffee-park", { ratioDesktop: "1920 / 620" }),
    wide("coffee-proposal", { ratioDesktop: "1920 / 620" }),
    wide("coffee-night", { ratioDesktop: "1920 / 620" }),
    copy(
      [
        "The whole film moves one way. The camera travels alongside like a side-scrolling game, the rooms go by like doll's houses, and the music never lets her catch her breath.",
      ],
      {
        tone: PARK,
        size: "lead",
        actions: [{ watch: "coffee-run", label: "Watch it, 3 minutes" }],
      },
    ),
    billing("coffee-run"),
    programme("After the coffee", [
      { name: "The Daily Dweebs", note: "One more minute", to: "/landing/solo-shorts" },
      { name: "Hjalti Hjálmarsson", note: "The director", to: "/landing/hjalti-hjalmarsson" },
    ]),
  ],
});
