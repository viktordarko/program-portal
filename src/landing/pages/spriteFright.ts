import { FILMS } from "@/catalogue/films";

import {
  billing,
  copy,
  lobbyCards,
  over,
  page,
  programme,
  stacked,
  statement,
  ticker,
  wide,
} from "../kit";

const NIGHT = { ground: "#08182a", ink: "#cfe9ff" };

export default page({
  slug: "sprite-fright",
  name: "Sprite Fright",
  description:
    "Five loud teenagers, one quiet forest, and mushrooms with a long memory. A comedy that goes wrong.",
  banner: "sprite-mushrooms",
  palette: { ground: "#a5cf4c", ink: "#14250a", accent: "#c81f3a", accentInk: "#ffffff" },
  parts: [
    stacked({
      kicker: "By Matthew Luhn and Hjalti Hjálmarsson, 2021",
      lines: ["What a lovely", "forest"],
      picture: "sprite-mushrooms",
      actions: [{ watch: "sprite-fright" }],
    }),
    copy([FILMS["sprite-fright"].synopsis], { size: "lead" }),
    ticker(["Take only photographs", "Leave only footprints", "Pick up your crisps"]),
    lobbyCards(["sprite-teens", "sprite-picnic", "sprite-bird", "sprite-log", "sprite-clearing"]),
    wide("sprite-sunset", { ratioDesktop: "1920 / 700" }),
    statement("Then the sun goes down", { tone: NIGHT, align: "center", alone: true }),
    over({
      as: "h2",
      kicker: "Rated PG-13 by its makers: comic horror and peril",
      lines: ["Sprite", "Fright"],
      picture: "sprite-night",
      actions: [{ watch: "sprite-fright", label: "Watch it with the lights off" }],
      tone: NIGHT,
    }),
    statement("A premiere, with a confirmed seat", { tone: NIGHT }),
    copy(
      [
        "A pass alone does not open this one: the house confirms each seat. The guest pass already has one, so a guest can walk straight in.",
      ],
      { tone: NIGHT, actions: [{ to: "/memberships", label: "See the passes" }] },
    ),
    billing("sprite-fright", NIGHT),
    programme(
      "If you make it out",
      [
        { name: "Co-directed", note: "The other one is a spy comedy", to: "/landing/co-directed" },
        { name: "Hjalti Hjálmarsson", note: "Co-director", to: "/landing/hjalti-hjalmarsson" },
      ],
      NIGHT,
    ),
  ],
});
