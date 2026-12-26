import { DIRECTORS } from "@/catalogue/directors";

import { page, programme, row, screen, split, statement, copy } from "../kit";

const SEA = { ground: "#d9682b", ink: "#1f0d04" };
const NIGHT = { ground: "#15110d", ink: "#ecd9bd" };

export default page({
  slug: "vincent-moon",
  name: "Vincent Moon",
  description:
    "An independent filmmaker who travels with a camera and a recorder, and films music where it lives.",
  banner: "moon-dusk",
  palette: DIRECTORS["vincent-moon"].palette,
  parts: [
    split({
      kicker: "Filmmaker and sound explorer",
      lines: ["Vincent", "Moon"],
      intro:
        "Most music films start with a stage. These start with a sea wall, a field at dusk, a street full of voices, and people playing where they already play.",
      picture: "moon-dusk",
      actions: [
        { watch: "esperando-el-tsunami", label: "Watch the feature" },
        { watch: "andrea-pisu", label: "Start with four minutes" },
      ],
    }),
    screen("51521657", { poster: "moon-palenque", label: "Play the trailer" }),
    row({
      heading: "Colombia",
      note: "One feature, two sessions",
      text: "A journey across the country with the duo Lulacruza, improvised as it went. Then two sessions recorded along the same road.",
      picture: "moon-pampei",
      actions: [{ to: "/landing/colombia", label: "Go to Colombia" }],
      tone: SEA,
    }),
    row({
      heading: "Sardinia",
      note: "One film, two sessions",
      text: "Reed pipes in the dark, a guitar played with a bow, and a street game made of shouted numbers.",
      picture: "moon-putzu",
      actions: [{ to: "/landing/sardinia", label: "Go to Sardinia" }],
      tone: NIGHT,
      flip: true,
    }),
    statement("Free to share, not to sell"),
    copy([
      "Before these came the Take Away Shows, which Vincent Moon co-created with La Blogothèque. The Petites Planètes collection documents music and ritual around the world, under a licence that lets anyone copy it, show it and build on it, as long as nobody makes money from it. That holds here too.",
    ]),
    programme("Six films", [
      { name: "Colombia", note: "3 films", to: "/landing/colombia" },
      { name: "Sardinia", note: "3 films", to: "/landing/sardinia" },
    ]),
  ],
});
