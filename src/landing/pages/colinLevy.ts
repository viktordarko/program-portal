import { DIRECTORS } from "@/catalogue/directors";

import { copy, filmRow, page, programme, split, statement, title, whole } from "../kit";

const SNOW = { ground: "#dde3e8", ink: "#1d1714" };
const SHOP = { ground: "#1d1210", ink: "#ffe3cc" };

export default page({
  slug: "colin-levy",
  name: "Colin Levy",
  description: "The director of Sintel, and co-director of Agent 327: Operation Barbershop.",
  banner: "sintel-scales",
  palette: DIRECTORS["colin-levy"].palette,
  parts: [
    split({
      kicker: "Director",
      lines: ["Colin", "Levy"],
      intro:
        "A writer and director based in Los Angeles, who worked at Pixar on films including Inside Out and Finding Dory. Both films here were made in Amsterdam.",
      picture: "sintel-scales",
      actions: [{ watch: "sintel" }, { to: "/landing/sintel", label: "About Sintel" }],
    }),
    filmRow("sintel", { picture: "sintel-snow", about: "/landing/sintel", tone: SNOW, flip: true }),
    statement("Seven years later, a haircut"),
    copy([
      "Sintel is fifteen minutes long and carries its grief all the way up a mountain. Agent 327 is four minutes long and never leaves the barbershop. Watch them in that order.",
    ]),
    title(["Agent 327"], { tone: SHOP, kicker: "Co-directed with Hjalti Hjálmarsson, 2017" }),
    whole("agent-red", { tone: SHOP }),
    copy(
      [
        "A secret agent, an arch enemy and an open razor. It was made as the teaser for a longer film, and it behaves like the best scene of it.",
      ],
      {
        tone: SHOP,
        size: "lead",
        // Under the picture, which carries a line of copyright at its foot.
        actions: [
          { watch: "agent-327", label: "Watch Agent 327" },
          { to: "/landing/co-directed", label: "About the film" },
        ],
      },
    ),
    programme("Who else was in the room", [
      {
        name: "Hjalti Hjálmarsson",
        note: "Co-directed Agent 327",
        to: "/landing/hjalti-hjalmarsson",
      },
      { name: "Andy Goralczyk", note: "Designed it", to: "/landing/andy-goralczyk" },
    ]),
  ],
});
