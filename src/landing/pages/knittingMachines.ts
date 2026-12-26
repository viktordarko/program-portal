import type { StyleObject } from "@viktordarko/fullmode-renderer";

import {
  billing,
  copy,
  element,
  facts,
  filmRow,
  page,
  programme,
  stacked,
  statement,
  synopsis,
  title,
} from "../kit";

const PINE = { ground: "#123f2c", ink: "#f1f7e6" };

/** A row of stitches, drawn with nothing but gradients. */
const STITCHES: StyleObject = {
  height: "clamp(3rem, 6dvw, 6rem)",
  width: "100dvw",
  background:
    "repeating-linear-gradient(60deg, #ffffff 0 0.5rem, transparent 0.5rem 1rem), repeating-linear-gradient(-60deg, #123f2c 0 0.5rem, #b82c22 0.5rem 1rem)",
};

export default page({
  slug: "knitting-machines",
  name: "Knitting machines",
  description:
    "What happens when somebody opens up a knitting machine and rewrites how it thinks. Two films by Sam Muirhead.",
  banner: "muirhead-qr",
  palette: { ground: "#b82c22", ink: "#ffffff", accent: "#123f2c", accentInk: "#f1f7e6" },
  parts: [
    stacked({
      kicker: "Two films by Sam Muirhead",
      lines: ["A scarf you", "can scan"],
      picture: "muirhead-qr",
      actions: [{ watch: "hacked-knitting", label: "Watch the first film" }],
    }),
    [element("separator", { color: "transparent", fullLength: true, additionalStyle: STITCHES })],
    copy(
      [
        "Anything that can be drawn in squares, a knitting machine can knit: a map, a snowflake, a code your phone will read. First somebody has to teach it to listen to a laptop.",
      ],
      { size: "lead" },
    ),
    // Its picture is the one at the top of the page: there is one published frame for each film.
    title(["Fabienne’s", "hacked machine"], {
      tone: PINE,
      kicker: facts("hacked-knitting"),
      measureDesktop: "62dvw",
    }),
    copy([synopsis("hacked-knitting")], {
      tone: PINE,
      size: "lead",
      actions: [{ watch: "hacked-knitting", label: "Watch Fabienne’s hacked machine" }],
    }),
    statement("One stitch is one pixel", { alone: true }),
    filmRow("in-deep-knit", { picture: "muirhead-knit", tone: PINE, flip: true, titleCard: true }),
    [element("separator", { color: "transparent", fullLength: true, additionalStyle: STITCHES })],
    billing("hacked-knitting"),
    programme("Same street, other rooms", [
      { name: "Open workshops", note: "3 films", to: "/landing/open-workshops" },
      { name: "Sam Muirhead", note: "The filmmaker", to: "/landing/sam-muirhead" },
    ]),
  ],
});
