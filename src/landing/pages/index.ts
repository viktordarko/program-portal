import type { LandingPageData } from "../types";

/**
 * The landing pages, each behind a dynamic import so a page only reaches the browser when somebody
 * opens it. The slugs are catalogue ids: a pass, a director, a series, a season or a film.
 */
const PAGES = {
  "festival-pass": () => import("./festivalPass"),

  "pablo-vazquez": () => import("./pabloVazquez"),
  caminandes: () => import("./caminandes"),

  "hjalti-hjalmarsson": () => import("./hjaltiHjalmarsson"),
  "solo-shorts": () => import("./soloShorts"),
  "coffee-run": () => import("./coffeeRun"),
  "co-directed": () => import("./coDirected"),
  "sprite-fright": () => import("./spriteFright"),

  "colin-levy": () => import("./colinLevy"),
  sintel: () => import("./sintel"),

  "andy-goralczyk": () => import("./andyGoralczyk"),
  spring: () => import("./spring"),

  "vincent-moon": () => import("./vincentMoon"),
  colombia: () => import("./colombia"),
  sardinia: () => import("./sardinia"),

  "sam-muirhead": () => import("./samMuirhead"),
  "knitting-machines": () => import("./knittingMachines"),
  "open-workshops": () => import("./openWorkshops"),

  "first-open-movies": () => import("./firstOpenMovies"),
  "two-dimensions": () => import("./twoDimensions"),
} as const satisfies Record<string, () => Promise<{ default: LandingPageData }>>;

export type LandingSlug = keyof typeof PAGES;

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the keys of the object above
export const LANDING_SLUGS = Object.keys(PAGES) as LandingSlug[];

export const isLandingSlug = (slug: string | undefined): slug is LandingSlug =>
  slug !== undefined && Object.hasOwn(PAGES, slug);

export const loadLandingPage = async (slug: LandingSlug): Promise<LandingPageData> =>
  (await PAGES[slug]()).default;
