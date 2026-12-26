import {
  billing,
  copy,
  filmRow,
  gallery,
  page,
  programme,
  screen,
  stacked,
  ticker,
  title,
} from "../kit";

const ROAD = { ground: "#e2a24c", ink: "#24160a" };
const FENCE = { ground: "#1d63a8", ink: "#ffffff" };
const SNOW = { ground: "#f3f8fa", ink: "#10222b" };

export default page({
  slug: "caminandes",
  name: "Caminandes",
  description:
    "Koro the llama against a road, a fence and a penguin. Three short films by Pablo Vazquez.",
  banner: "koro-wires",
  palette: { ground: "#a9dfe6", ink: "#0d2530", accent: "#c8430f", accentInk: "#ffffff" },
  parts: [
    stacked({
      kicker: "Three films by Pablo Vazquez",
      lines: ["Caminandes"],
      picture: "koro-wires",
      actions: [{ watch: "llama-drama", label: "Start at the beginning" }],
    }),
    copy(
      [
        "Koro is a llama in Patagonia. Koro has never won an argument with the landscape, and has never once let that be the end of it.",
      ],
      { size: "lead" },
    ),
    title(["Koro v. the road"], { tone: ROAD, spacing: { padding: "4rem 5dvw 2rem" } }),
    filmRow("llama-drama", { picture: "koro-road", heading: "Llama Drama", tone: ROAD }),
    title(["Koro v. the fence"], { tone: FENCE, spacing: { padding: "4rem 5dvw 2rem" } }),
    filmRow("gran-dillama", {
      picture: "koro-shock",
      heading: "Gran Dillama",
      tone: FENCE,
      flip: true,
    }),
    title(["Koro v. the penguin"], { tone: SNOW, spacing: { padding: "4rem 5dvw 2rem" } }),
    filmRow("llamigos", { picture: "koro-oti", heading: "Llamigos", tone: SNOW }),
    screen("149148896", { poster: "koro-ice", label: "Play the Llamigos trailer", tone: SNOW }),
    ticker(["The faces of Koro", "Hopeful", "Suspicious", "Electrocuted", "Hungry", "Frozen"]),
    gallery(["koro-clouds", "koro-stare", "koro-worry", "koro-berry", "koro-fallen", "koro-snow"]),
    billing("llamigos", SNOW),
    programme("Keep walking", [
      { name: "Pablo Vazquez", note: "The director", to: "/landing/pablo-vazquez" },
      { name: "Hjalti Hjálmarsson", note: "Koro's animator", to: "/landing/hjalti-hjalmarsson" },
    ]),
  ],
});
