import {
  billing,
  copy,
  facts,
  filmRow,
  page,
  programme,
  stacked,
  statement,
  synopsis,
  title,
} from "../kit";

const FOREST = { ground: "#1f6b4a", ink: "#f1f7e6" };
const YELLOW = { ground: "#ffd84d", ink: "#14331f" };
const TEAL = { ground: "#0f4a52", ink: "#dff6f4" };

export default page({
  slug: "open-workshops",
  name: "Open workshops",
  description:
    "Three rooms in Berlin where strangers teach each other to build, code and count. Films by Sam Muirhead.",
  banner: "muirhead-class",
  palette: { ground: "#cfe6d6", ink: "#112b1e", accent: "#e5482d", accentInk: "#1d0703" },
  parts: [
    stacked({
      kicker: "Three films by Sam Muirhead",
      lines: ["Three rooms", "in Berlin"],
      picture: "muirhead-class",
      actions: [{ watch: "opentechschool", label: "Watch the coding class" }],
    }),
    copy(
      [
        "Each of these films starts the same way. Somebody knew how to do a thing, found a room with tables in it, and told people to come.",
      ],
      { size: "lead" },
    ),
    title(["Room 1: build"], { tone: YELLOW, measureDesktop: "60dvw" }),
    filmRow("reprap", { picture: "muirhead-printer", tone: YELLOW }),
    // Its picture is the one at the top of the page: there is one published frame for each film.
    title(["Room 2: code"], {
      tone: FOREST,
      kicker: `OpenTechSchool, ${facts("opentechschool")}`,
      measureDesktop: "60dvw",
    }),
    copy([synopsis("opentechschool")], {
      tone: FOREST,
      size: "lead",
      actions: [{ watch: "opentechschool", label: "Watch OpenTechSchool" }],
    }),
    title(["Room 3: count"], { tone: TEAL, measureDesktop: "60dvw" }),
    filmRow("school-of-data", { picture: "muirhead-data", tone: TEAL, titleCard: true }),
    statement("Bring a laptop. Or just a question.", { alone: true }),
    billing("reprap"),
    programme("Down the hall", [
      { name: "Knitting machines", note: "2 films", to: "/landing/knitting-machines" },
      { name: "Sam Muirhead", note: "The filmmaker", to: "/landing/sam-muirhead" },
    ]),
  ],
});
