import {
  billing,
  copy,
  filmRow,
  gallery,
  lobbyCards,
  page,
  programme,
  screen,
  stacked,
  statement,
  title,
} from "../kit";

const RUST = { ground: "#5a2c0c", ink: "#ffe2b8" };
const MEADOW = { ground: "#7fc241", ink: "#12240a" };
const SNOW = { ground: "#dde3e8", ink: "#1d1714" };

export default page({
  slug: "first-open-movies",
  name: "The first open movies",
  description:
    "Elephants Dream, Big Buck Bunny and Sintel: the three films that proved a studio could give everything away.",
  banner: "bunny-meadow",
  palette: { ground: "#f2c230", ink: "#1d1503", accent: "#1d1503", accentInk: "#f7d873" },
  parts: [
    stacked({
      kicker: "A season: the first open movies",
      lines: ["Here, take it"],
      picture: "bunny-meadow",
      actions: [
        { watch: "elephants-dream", label: "Start in 2006" },
        { to: "/memberships", label: "Which pass opens it" },
      ],
    }),
    copy(
      [
        "In 2006 a small team in Amsterdam finished a film and gave away all of it: the film, the characters, the sets, every file. Then they did it again. By the third time, nobody could call it an accident.",
      ],
      { size: "lead" },
    ),
    title(["2006"], { tone: RUST, measureDesktop: "38dvw" }),
    filmRow("elephants-dream", {
      picture: "elephants-quarrel",
      text: "Proog leads young Emo through a vast machine he claims to understand. Emo is beginning to see something else.",
      tone: RUST,
    }),
    lobbyCards(["elephants-cables", "elephants-green", "elephants-wires", "elephants-proog"], RUST),
    title(["2008"], { tone: MEADOW, measureDesktop: "38dvw" }),
    filmRow("big-buck-bunny", { picture: "bunny-forest", tone: MEADOW, flip: true }),
    screen("798022", {
      poster: "bunny-rodents",
      label: "Play the trailer",
      tone: MEADOW,
    }),
    gallery(["bunny-frank", "bunny-bow", "bunny-poster"], MEADOW),
    title(["2010"], { tone: SNOW, measureDesktop: "38dvw" }),
    filmRow("sintel", { picture: "sintel-fire", about: "/landing/sintel", tone: SNOW }),
    statement("Every season ends"),
    copy([
      "Seasons at Commons Cinema have a closing date, the same one for everybody. Two of these films have a way to stay: Sintel is yours for good when it comes to you through its director, and the guest pass keeps Big Buck Bunny for life.",
    ]),
    billing("elephants-dream"),
    programme("What came after", [
      { name: "Colin Levy", note: "Who directed the third", to: "/landing/colin-levy" },
      {
        name: "Andy Goralczyk",
        note: "Art director of the first two",
        to: "/landing/andy-goralczyk",
      },
      { name: "Two dimensions", note: "Another season", to: "/landing/two-dimensions" },
    ]),
  ],
});
