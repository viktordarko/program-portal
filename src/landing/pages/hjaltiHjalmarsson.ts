import { DIRECTORS } from "@/catalogue/directors";

import { copy, filmRow, page, programme, split, statement, title, wheel } from "../kit";

const CORAL = { ground: "#ff7a5c", ink: "#26102b" };
const COLD = { ground: "#04191f", ink: "#bff1f2" };

export default page({
  slug: "hjalti-hjalmarsson",
  name: "Hjalti Hjálmarsson",
  description:
    "Animation director at Blender Studio, and director of Coffee Run, The Daily Dweebs and Charge.",
  banner: "coffee-date",
  palette: DIRECTORS["hjalti-hjalmarsson"].palette,
  parts: [
    split({
      kicker: "Director and animator",
      lines: ["Hjalti", "Hjálmarsson"],
      intro:
        "The animation director at Blender Studio. When a character on this site makes you laugh by waiting half a second too long, this is probably why.",
      picture: "coffee-date",
      actions: [
        { watch: "coffee-run", label: "Watch Coffee Run" },
        { to: "/landing/solo-shorts", label: "The solo shorts" },
      ],
    }),
    statement("Four films to start with", { tone: CORAL, align: "center" }),
    wheel(
      [
        {
          id: "coffee-run",
          name: "Coffee Run",
          caption: "A break-up, taken at a sprint",
          to: "/landing/coffee-run",
        },
        {
          id: "daily-dweebs",
          name: "The Daily Dweebs",
          caption: "Dinner is served. Dixey has feelings about it",
          to: "/landing/solo-shorts",
        },
        {
          id: "agent-327",
          name: "Agent 327",
          caption: "The closest shave in the Dutch secret service",
          to: "/landing/co-directed",
        },
        {
          id: "sprite-fright",
          name: "Sprite Fright",
          caption: "Do not litter",
          to: "/landing/sprite-fright",
        },
      ],
      { tone: CORAL },
    ),
    title(["Alone or", "with company"]),
    copy([
      "Two shorts were made as sole director: one minute with a pet at dinner time, and three with a woman who cannot stop running. Two more were shared, with Colin Levy on a spy comedy and Matthew Luhn on a forest horror.",
      "The credits go wider than that. The animation on Caminandes, Glass Half and Spring was led by the same hand.",
    ]),
    filmRow("charge", {
      picture: "charge-wreck",
      note: "2022, coming soon",
      text: "Energy has run short. An old man breaks into a battery factory and meets the droid that guards it. It has not been released on Vimeo, so for now it plays at Blender Studio.",
      tone: COLD,
    }),
    programme("Two ways in", [
      { name: "Solo shorts", note: "2 films", to: "/landing/solo-shorts" },
      { name: "Co-directed", note: "2 films", to: "/landing/co-directed" },
    ]),
  ],
});
