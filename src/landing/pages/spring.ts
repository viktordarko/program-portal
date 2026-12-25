import { FILMS } from "@/catalogue/films";

import { billing, copy, gallery, living, over, page, programme, row, statement } from "../kit";

const THAW = { ground: "#bfe3d0", ink: "#0f2b22" };

export default page({
  slug: "spring",
  name: "Spring",
  description:
    "Spring is late this year. A shepherd girl and her dog climb above the clouds to find out why.",
  banner: "spring-ridge",
  palette: { ground: "#142b4d", ink: "#e4eefc", accent: "#ff6b57", accentInk: "#1d0a12" },
  parts: [
    over({
      kicker: "A film by Andy Goralczyk, 2019",
      lines: ["Spring", "is late"],
      picture: "spring-ridge",
      // The girl stands left of the middle, so the title is kept narrow and the picture moved over.
      measureDesktop: "39dvw",
      keep: "left",
      actions: [{ watch: "spring" }],
    }),
    copy([FILMS.spring.synopsis], { size: "lead" }),
    row({
      heading: "She has a stick",
      note: "The girl",
      text: "No dialogue, no explanation. She has done this climb before, or somebody taught her how, and the film trusts you to work out which.",
      picture: "spring-girl",
      actions: [{ watch: "spring", label: "Climb with her" }],
      tone: { ground: "#5b1f2b", ink: "#ffe3df" },
    }),
    row({
      heading: "The dog has opinions",
      note: "The other one",
      text: "Small, black, mostly fur. Comes along because nobody said not to, and is braver than is sensible at that size.",
      picture: "spring-dog",
      actions: [{ watch: "spring", label: "Follow the dog" }],
      tone: { ground: "#0d1c33", ink: "#d7e6fb" },
      flip: true,
    }),
    statement("How the mountains got their light"),
    copy([
      "Pablo Vazquez and Sam Van Hulle lit the film. This reel is Pablo Vazquez's part of it, shot by shot.",
    ]),
    living("409552503", {
      still: "spring-spirit",
      actions: [{ watch: "lighting-spring", label: "Watch the lighting reel" }],
    }),
    gallery(["spring-poster", "spring-house", "spring-pillar-poster"], THAW),
    billing("spring", THAW),
    programme("Further up", [
      { name: "Andy Goralczyk", note: "The director", to: "/landing/andy-goralczyk" },
      { name: "Pablo Vazquez", note: "The light", to: "/landing/pablo-vazquez" },
    ]),
  ],
});
