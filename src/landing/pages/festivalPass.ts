import { FILM_BY_ID, FILM_IDS } from "@/catalogue/films";

import {
  element,
  copy,
  gallery,
  lobbyCards,
  over,
  page,
  programme,
  row,
  statement,
  ticker,
  title,
  wheel,
} from "../kit";
import { publicDomainYear } from "../kit/publicDomainDay";

const NIGHT = { ground: "#17070a", ink: "#ffe9e4" };
const GOLD = { ground: "#ffd23f", ink: "#2b0508" };

export default page({
  slug: "festival-pass",
  name: "Festival Pass",
  description: "Six directors, twenty-five films and one pass. Every film is free to share.",
  banner: "koro-lighthouse",
  palette: { ground: "#c8283a", ink: "#ffffff", accent: "#ffd23f", accentInk: "#2b0508" },
  parts: [
    over({
      kicker: "Commons Cinema presents",
      lines: ["Festival", "Pass"],
      picture: "koro-lighthouse",
      // The beam of the lighthouse is nearly as light as the title on it.
      fadeTo: "115%",
      actions: [
        { to: "/enter", label: "Get the guest pass" },
        { to: "/memberships", label: "The passes" },
      ],
    }),
    copy(
      [
        "Six directors, twenty-five films, every premiere and the season now showing. All of it was given away on purpose by the people who made it.",
      ],
      { size: "lead" },
    ),
    ticker(
      // The season "Two dimensions" is ticketed on its own, so the pass does not open these two.
      FILM_IDS.filter((id) => id !== "glass-half" && id !== "hero").flatMap(
        (id) => FILM_BY_ID[id]?.title ?? [],
      ),
      { size: "clamp(1.5rem, 1rem + 2dvw, 3rem)" },
    ),
    statement("Six people who gave their films away", { tone: NIGHT, align: "center" }),
    wheel(
      [
        {
          id: "pablo-vazquez",
          name: "Pablo Vazquez",
          caption: "A llama, a road, a fence, a penguin",
          to: "/landing/pablo-vazquez",
        },
        {
          id: "hjalti-hjalmarsson",
          name: "Hjalti Hjálmarsson",
          caption: "Comedies built on timing",
          to: "/landing/hjalti-hjalmarsson",
        },
        {
          id: "colin-levy",
          name: "Colin Levy",
          caption: "A dragon and a barbershop",
          to: "/landing/colin-levy",
        },
        {
          id: "andy-goralczyk",
          name: "Andy Goralczyk",
          caption: "Mountains, spirits and one small dog",
          to: "/landing/andy-goralczyk",
        },
        {
          id: "vincent-moon",
          name: "Vincent Moon",
          caption: "Music, filmed where it lives",
          to: "/landing/vincent-moon",
        },
        {
          id: "sam-muirhead",
          name: "Sam Muirhead",
          caption: "A year of doing it in the open",
          to: "/landing/sam-muirhead",
        },
      ],
      { tone: NIGHT },
    ),
    row({
      heading: "The first open movies",
      note: "The season now showing",
      text: "Elephants Dream, Big Buck Bunny and Sintel: three films, four years, and the end of the idea that you cannot give a film away. The season has a closing date, and the pass covers it until then.",
      picture: "elephants-red",
      actions: [{ to: "/landing/first-open-movies", label: "See the season" }],
      tone: NIGHT,
      flip: true,
    }),
    title(["What it costs"], { tone: GOLD, measureDesktop: "62dvw" }),
    copy(
      [
        "Nothing. This is a demonstration of a members' library, so the passes are props: there is no checkout, and nobody will ask for your card.",
        "The films are real, and they are free at their source too. Each one's page links to it, names its licence and credits the people who made it.",
      ],
      { tone: GOLD },
    ),
    [
      element("countdownTimer", {
        fullLength: true,
        targetTime: `${publicDomainYear()}-01-01T00:00:00`,
        timezone: "America/New_York",
        theme: "flip",
        mainColor: "#ffd23f",
        digitsColor: "#17070a",
        size: "xsm",
        sizeDesktop: "xsm",
        additionalStyle: {
          boxSizing: "border-box",
          padding: "clamp(3rem, 7dvw, 7rem) 1rem 1.5rem",
          background: NIGHT.ground,
          "--font-countdown": "var(--font-display)",
        },
        additionalStyleDesktop: {
          boxSizing: "border-box",
          padding: "clamp(3rem, 7dvw, 7rem) 1rem 2rem",
          background: NIGHT.ground,
          "--font-countdown": "var(--font-display)",
          "--card-width": "5dvw",
          "--card-height": "7.5dvw",
        },
      }),
    ],
    copy(
      [
        `Until Public Domain Day. On 1 January, works first published in ${publicDomainYear() - 96} become free for everyone in the United States.`,
      ],
      { tone: NIGHT, size: "lead", align: "center" },
    ),
    lobbyCards(
      [
        "spring-spirit",
        "sprite-teens",
        "coffee-date",
        "sintel-scales",
        "koro-mine",
        "moon-palenque",
      ],
      { ground: "#c8283a", ink: "#ffffff" },
    ),
    statement("Show one to a room full of people"),
    copy(
      [
        "Every licence here allows a public screening. Vincent Moon's films may not be used to make money, and Agent 327 must be shown whole. Everything else asks only for a credit.",
      ],
      {
        actions: [
          { screening: "a film from Commons Cinema", label: "Email us about a screening" },
          { to: "/about", label: "Read the licences" },
        ],
      },
    ),
    gallery(["muirhead-class", "dweebs-dixey", "bunny-frank"]),
    programme("Start with somebody", [
      { name: "Pablo Vazquez", to: "/landing/pablo-vazquez" },
      { name: "Hjalti Hjálmarsson", to: "/landing/hjalti-hjalmarsson" },
      { name: "Colin Levy", to: "/landing/colin-levy" },
      { name: "Andy Goralczyk", to: "/landing/andy-goralczyk" },
      { name: "Vincent Moon", to: "/landing/vincent-moon" },
      { name: "Sam Muirhead", to: "/landing/sam-muirhead" },
    ]),
  ],
});
