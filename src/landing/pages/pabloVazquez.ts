import { DIRECTORS } from "@/catalogue/directors";

import { copy, facts, living, page, programme, row, split, statement } from "../kit";

const SKY = { ground: "#8fd3de", ink: "#0d2530" };
const DUSK = { ground: "#0f2440", ink: "#e2efff" };

export default page({
  slug: "pablo-vazquez",
  name: "Pablo Vazquez",
  description:
    "The director of Caminandes: three short films about a llama, and the light in Andy Goralczyk's Spring.",
  banner: "koro-fence",
  palette: DIRECTORS["pablo-vazquez"].palette,
  parts: [
    split({
      kicker: "Director",
      lines: ["Pablo", "Vazquez"],
      intro:
        "The artist behind Caminandes: three very short films about a llama who will not take no for an answer.",
      picture: "koro-fence",
      actions: [
        { watch: "gran-dillama", label: "Watch Gran Dillama" },
        { to: "/landing/caminandes", label: "Meet Koro" },
      ],
    }),
    row({
      heading: "Caminandes",
      note: "A series in three parts, 2013 to 2016",
      text: "Koro lives in Patagonia and wants simple things: to cross a road, to eat the better grass, to have one berry. Each film gives Koro one thing to want and one thing in the way.",
      picture: "koro-stare",
      actions: [{ to: "/landing/caminandes", label: "See the series" }],
      tone: SKY,
      flip: true,
    }),
    statement("Then there is the matter of the light", { tone: DUSK }),
    copy(
      [
        "On Spring, Pablo Vazquez worked for another director. Lighting is the part of an animated film nobody notices when it is right: which side of a mountain is cold, how blue an evening gets, where a fire reaches. The reel below is that work with nothing else around it.",
      ],
      { tone: DUSK, size: "lead" },
    ),
    living("409552503", {
      still: "spring-house",
      actions: [
        { watch: "lighting-spring", label: "Watch the reel" },
        { to: "/landing/spring", label: "About Spring" },
      ],
    }),
    programme("Everything by Pablo Vazquez in the festival", [
      { name: "Llama Drama", note: facts("llama-drama"), to: "/landing/caminandes" },
      { name: "Gran Dillama", note: facts("gran-dillama"), to: "/landing/caminandes" },
      { name: "Llamigos", note: facts("llamigos"), to: "/landing/caminandes" },
      { name: "Lighting Reel", note: facts("lighting-spring"), to: "/landing/spring" },
    ]),
  ],
});
