import { billing, copy, gallery, over, page, programme, statement, title, wide } from "../kit";

const EMBER = { ground: "#1d0f0a", ink: "#f6dcc6" };

export default page({
  slug: "sintel",
  name: "Sintel",
  description:
    "A girl finds a wounded baby dragon. When it is taken from her, she walks to the end of the world to bring it home.",
  banner: "sintel-dragon",
  palette: { ground: "#dde3e8", ink: "#1d1714", accent: "#9c2d17", accentInk: "#ffffff" },
  parts: [
    over({
      kicker: "A film by Colin Levy, 2010",
      lines: ["Sintel"],
      picture: "sintel-snow",
      measureDesktop: "min(60dvw, 120svh)",
      fadeTo: "100%",
      actions: [{ watch: "sintel" }],
    }),
    copy(
      [
        "It was too small to fly, and one wing was hurt. She took it home, and she named it Scales.",
      ],
      { size: "lead" },
    ),
    wide("sintel-alley", { ratioDesktop: "1920 / 760" }),
    statement("What would you walk through to get back the one thing that was yours?", {
      tone: EMBER,
      alone: true,
    }),
    wide("sintel-fire", { tone: EMBER }),
    copy(
      [
        "Most of the film is told by a fire. Sintel, half frozen, is asked by a shaman what brought her this far up the mountain, and she answers.",
        "It was the third open movie from the Blender Foundation, and the first to try for tragedy. The whole production was published along with it: characters, sets and scenes, for anyone to open and take apart.",
      ],
      { tone: EMBER },
    ),
    gallery(["sintel-hut", "sintel-scales", "sintel-dragon"], EMBER),
    title(["Fifteen minutes"], { measureDesktop: "70dvw" }),
    copy(["Fantasy violence, and a sad ending. Best seen in one sitting, with the sound up."], {
      size: "lead",
      actions: [{ watch: "sintel" }],
    }),
    billing("sintel"),
    programme("On the way down", [
      { name: "Colin Levy", note: "The director", to: "/landing/colin-levy" },
      { name: "The first open movies", note: "The season", to: "/landing/first-open-movies" },
    ]),
  ],
});
