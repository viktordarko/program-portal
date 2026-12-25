import type { Program } from "@/interfaces";

import type { FilmId } from "./films";

/**
 * How the films are gathered: a pass opens directors and seasons, a director holds series, a
 * series holds films. The depth varies on purpose. Colin Levy's two films sit directly under the
 * name; Vincent Moon's sit one level further down, under the country they were made in.
 */

export interface Collection {
  title: string;
  kind: "pass" | NonNullable<Program["collection"]>;
  /** What it is, in a sentence or two. Shown wherever the collection is listed or opened. */
  summary: string;
}

export const COLLECTIONS = {
  // ── Passes (ids match src/config/membershipTiers.ts) ──────────────────────────────
  "festival-pass": {
    title: "Festival Pass",
    kind: "pass",
    summary: "Every director, every premiere and the season now showing.",
  },
  "weekend-pass": {
    title: "Weekend Pass",
    kind: "pass",
    summary:
      "Everything in the Matinee Pass, plus Colin Levy, Andy Goralczyk and the films that started open cinema.",
  },
  "matinee-pass": {
    title: "Matinee Pass",
    kind: "pass",
    summary: "The short and silly end of the programme. Nothing runs longer than four minutes.",
  },
  "documentary-pass": {
    title: "Documentary Pass",
    kind: "pass",
    summary: "Music on the road with Vincent Moon, and a year of open source with Sam Muirhead.",
  },

  // ── Directors ─────────────────────────────────────────────────────────────────────
  "pablo-vazquez": {
    title: "Pablo Vazquez",
    kind: "director",
    summary:
      "The artist behind Caminandes, three very short films about a llama who will not take no for an answer.",
  },
  "hjalti-hjalmarsson": {
    title: "Hjalti Hjálmarsson",
    kind: "director",
    summary:
      "Animation director at Blender Studio. Comedies built on timing, made alone or with a co-director.",
  },
  "colin-levy": {
    title: "Colin Levy",
    kind: "director",
    summary: "A dragon and a barbershop: two films made in Amsterdam, seven years apart.",
  },
  "andy-goralczyk": {
    title: "Andy Goralczyk",
    kind: "director",
    summary:
      "Art director at Blender Studio, with a hand in most of the animation shown here. Spring, written and directed alone, draws on a childhood in the mountains of Germany.",
  },
  "vincent-moon": {
    title: "Vincent Moon",
    kind: "director",
    summary:
      "An independent filmmaker who travels with a camera and a recorder, and films music where it lives.",
  },
  "sam-muirhead": {
    title: "Sam Muirhead",
    kind: "director",
    summary:
      "In 2012 Sam Muirhead set out to spend a year using only open source products, and filmed the people who make them.",
  },

  // ── Series ────────────────────────────────────────────────────────────────────────
  caminandes: {
    title: "Caminandes",
    kind: "series",
    summary: "Koro the llama against a road, a fence and a penguin. In that order.",
  },
  "solo-shorts": {
    title: "Solo shorts",
    kind: "series",
    summary: "One director, one idea each, three minutes at most.",
  },
  "co-directed": {
    title: "Co-directed",
    kind: "series",
    summary:
      "Two names on the chair: a spy comedy with Colin Levy, a forest horror with Matthew Luhn.",
  },
  colombia: {
    title: "Colombia",
    kind: "series",
    summary: "A feature made on the road with Lulacruza, and two sessions recorded along the way.",
  },
  sardinia: {
    title: "Sardinia",
    kind: "series",
    summary:
      "Mezzo Morra, filmed on the island in September 2011, and two of its musicians at length.",
  },
  "knitting-machines": {
    title: "Knitting machines",
    kind: "series",
    summary: "What happens when somebody opens up a knitting machine and rewrites how it thinks.",
  },
  "open-workshops": {
    title: "Open workshops",
    kind: "series",
    summary: "Three rooms in Berlin where strangers teach each other to build, code and count.",
  },

  // ── Seasons ───────────────────────────────────────────────────────────────────────
  "first-open-movies": {
    title: "The first open movies",
    kind: "season",
    summary:
      "2006, 2008, 2010. The three films that proved a studio could give everything away and keep going.",
  },
  "two-dimensions": {
    title: "Two dimensions",
    kind: "season",
    summary:
      "Flat shapes, drawn lines, and films made in 3D software that would rather you did not notice.",
  },
} as const satisfies Record<string, Collection>;

export type CollectionId = keyof typeof COLLECTIONS;
export type CatalogueId = CollectionId | FilmId;

export const COLLECTION_BY_ID: Readonly<Record<string, Collection>> = COLLECTIONS;
