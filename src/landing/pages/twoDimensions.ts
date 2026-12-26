import { FILMS } from "@/catalogue/films";

import {
  billing,
  copy,
  filmRow,
  gallery,
  page,
  programme,
  stacked,
  statement,
  ticker,
  title,
} from "../kit";

const YELLOW = { ground: "#ffe02e", ink: "#2b0a3d" };
const SKY = { ground: "#c9b6ec", ink: "#1f1140" };
const NIGHT = { ground: "#1b0d3a", ink: "#ffd7f0" };

export default page({
  slug: "two-dimensions",
  name: "Two dimensions",
  description: "Glass Half, Hero and Coffee Run: flat films made in software built for depth.",
  banner: "hero-pilot",
  palette: { ground: "#ff9ac6", ink: "#2b0a3d", accent: "#2b0a3d", accentInk: "#ffe02e" },
  parts: [
    stacked({
      kicker: "A season: two dimensions",
      lines: ["Look, no depth"],
      picture: "hero-pilot",
      actions: [{ watch: "hero", label: "Watch Hero" }],
    }),
    copy(
      [
        "Three films made in 3D software that would rather you did not notice. One hides its depth behind picture frames, one is drawn by hand in mid-air, and one never turns its head.",
      ],
      { size: "lead" },
    ),
    filmRow("glass-half", { picture: "glass-battle", tone: YELLOW, atTheSource: true }),
    filmRow("hero", { picture: "hero-city", tone: SKY, flip: true }),
    gallery(["hero-sky", "hero-poster", "hero-rain"], SKY),
    filmRow("coffee-run", { picture: "coffee-park", about: "/landing/coffee-run", tone: NIGHT }),
    ticker(["Half full", "Half empty", "Entirely flat"]),
    title(["The guest’s ticket", "has ended"], { measureDesktop: "60dvw" }),
    copy([
      "This season has a ticket of its own, outside the passes, and the guest's ran out two months ago. That is on purpose: the three films show the three things that can happen next.",
      "Glass Half ended with the ticket. Hero came with it to keep, so it still plays. Coffee Run joined the season after the ticket ran out, so the ticket never opens it, and the Festival Pass does.",
    ]),
    statement("Free at the source, always"),
    copy(
      [
        "An expired ticket only closes a door in this demonstration. Glass Half is one click away at Blender Studio, for nothing.",
      ],
      {
        actions: [{ elsewhere: FILMS["glass-half"].source, label: "Glass Half at Blender Studio" }],
      },
    ),
    billing("hero"),
    programme("Still open", [
      {
        name: "Hjalti Hjálmarsson",
        note: "Animated Glass Half",
        to: "/landing/hjalti-hjalmarsson",
      },
      {
        name: "The first open movies",
        note: "The season now showing",
        to: "/landing/first-open-movies",
      },
    ]),
  ],
});
