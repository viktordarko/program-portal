import dayjs from "dayjs";

import { type CatalogueId, COLLECTION_BY_ID, type CollectionId } from "@/catalogue/collections";
import { FILM_BY_ID, FILM_IDS, type FilmId } from "@/catalogue/films";
import { card, poster } from "@/catalogue/media";
import type { ProgramModule } from "@/components/ProgramVideos/interfaces";
import type {
  CustomAvailability,
  Program,
  ProgramsOfCombo,
  ProgramsOfUser,
  YYYYMMDD,
} from "@/interfaces";
import { formatDirectors } from "@/utilities/film";

/**
 * The database behind the mock API: the catalogue it serves to everyone, and what every visitor
 * holds. The films themselves live in `src/catalogue`; this file decides who may open them.
 *
 * Every date is relative to today, so a season that "ended two months ago" always has. The guest's
 * passes and tickets exercise the rules in docs/ACCESS_RULES.md; the comment next to each says
 * which. The rules' own tests run on `tests/fixtures/catalog.ts`, so the programme can change
 * without touching them.
 */

const day = (offset: number): YYYYMMDD => {
  const formatted = dayjs().add(offset, "day").format("YYYY-MM-DD");
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- dayjs formats exactly YYYY-MM-DD
  return formatted as YYYYMMDD;
};

export const SEED_DATES = {
  festivalPass: day(365),
  /** The day "The first open movies" closes, for everyone. */
  seasonCloses: day(180),
  /** The day the Sardinian films leave the festival. */
  sardiniaLeaves: day(90),
  /** The visitor's ticket for "Two dimensions" ran out two months ago. */
  ticketEnded: day(-60),
  seasonOpened: day(-400),
  addedAfterwards: day(-5),
};

const link = (
  programId: CatalogueId,
  over: Partial<Omit<ProgramsOfCombo, "programId">> = {},
): ProgramsOfCombo => ({ programId, expiryDate: "same", availability: "Available", ...over });

/** The page that presents an entry. Films without one of their own point at their director's. */
const landing = (slug: CollectionId | FilmId) => `/landing/${slug}`;

const PASSES: Partial<Record<CollectionId, ProgramsOfCombo[]>> = {
  "festival-pass": [
    link("pablo-vazquez"),
    link("hjalti-hjalmarsson"),
    link("colin-levy"),
    link("andy-goralczyk"),
    link("vincent-moon"),
    link("sam-muirhead"),
    // A season closes for everyone on the same day, so the link defers to the season's own date.
    link("first-open-movies", { expiryDate: "default" }),
  ],
  // The ladder nests: Weekend opens everything Matinee does, and Festival everything Weekend does.
  "weekend-pass": [
    link("caminandes"),
    link("solo-shorts"),
    link("colin-levy"),
    link("andy-goralczyk"),
    link("first-open-movies", { expiryDate: "default" }),
  ],
  "matinee-pass": [link("caminandes"), link("solo-shorts")],
  "documentary-pass": [link("vincent-moon"), link("sam-muirhead")],
};

const BUNDLES: Partial<Record<CollectionId, ProgramsOfCombo[]>> = {
  "pablo-vazquez": [link("caminandes"), link("lighting-spring")],
  // Four levels deep: festival-pass → hjalti-hjalmarsson → solo-shorts → coffee-run.
  "hjalti-hjalmarsson": [
    link("solo-shorts"),
    link("co-directed"),
    link("charge", { availability: "Coming Soon" }),
  ],
  "colin-levy": [
    // Lifetime on the link: whoever reaches Sintel through its director keeps it.
    link("sintel", { availability: "Now Playing", expiryDate: "Lifetime Access" }),
    link("agent-327"),
  ],
  "andy-goralczyk": [
    link("spring", { availability: "Now Playing" }),
    link("lighting-spring"),
    link("singularity", { availability: "Coming Soon" }),
  ],
  "vincent-moon": [link("colombia"), link("sardinia", { expiryDate: SEED_DATES.sardiniaLeaves })],
  "sam-muirhead": [link("knitting-machines"), link("open-workshops")],

  caminandes: [link("llama-drama"), link("gran-dillama"), link("llamigos")],
  "solo-shorts": [link("coffee-run", { availability: "Now Playing" }), link("daily-dweebs")],
  "co-directed": [
    link("agent-327"),
    // A premiere: shut until the member's seat is confirmed (SEED_CUSTOM_EXPIRY).
    link("sprite-fright", { availability: "Pending" }),
  ],
  colombia: [
    link("esperando-el-tsunami", { availability: "Now Playing" }),
    link("son-palenque"),
    link("pampei"),
  ],
  sardinia: [link("mezzo-morra"), link("paolo-angeli"), link("andrea-pisu")],
  "knitting-machines": [link("hacked-knitting"), link("in-deep-knit")],
  "open-workshops": [link("reprap"), link("opentechschool"), link("school-of-data")],

  "first-open-movies": [link("elephants-dream"), link("big-buck-bunny"), link("sintel")],
  // The visitor's ticket for this season has ended, and each film answers that differently.
  "two-dimensions": [
    // Followed the ticket: ended with it.
    link("glass-half", { addedAt: SEED_DATES.seasonOpened }),
    // Came with the ticket to keep.
    link("hero", { expiryDate: "Lifetime Access", addedAt: SEED_DATES.seasonOpened }),
    // Joined after the ticket ran out, so this ticket never opens it. The Festival Pass does.
    link("coffee-run", { expiryDate: "Lifetime Access", addedAt: SEED_DATES.addedAfterwards }),
  ],
};

/** Films with a landing page to themselves. The others are presented on their director's. */
const FILM_PAGES: Partial<Record<FilmId, CollectionId | FilmId>> = {
  "llama-drama": "caminandes",
  "gran-dillama": "caminandes",
  llamigos: "caminandes",
  "coffee-run": "coffee-run",
  "daily-dweebs": "solo-shorts",
  "agent-327": "co-directed",
  "sprite-fright": "sprite-fright",
  charge: "hjalti-hjalmarsson",
  sintel: "sintel",
  spring: "spring",
  "lighting-spring": "spring",
  singularity: "andy-goralczyk",
  "elephants-dream": "first-open-movies",
  "big-buck-bunny": "first-open-movies",
  "glass-half": "two-dimensions",
  hero: "two-dimensions",
  "esperando-el-tsunami": "colombia",
  "son-palenque": "colombia",
  pampei: "colombia",
  "mezzo-morra": "sardinia",
  "paolo-angeli": "sardinia",
  "andrea-pisu": "sardinia",
  "hacked-knitting": "knitting-machines",
  "in-deep-knit": "knitting-machines",
  reprap: "open-workshops",
  opentechschool: "open-workshops",
  "school-of-data": "open-workshops",
};

const base = (_id: CatalogueId, name: string): Program => ({
  _id,
  name,
  details: null,
  videoTrailer: null,
  bannerImgSrc: card(_id),
  squareImgSrc: card(_id),
  posterImgSrc: null,
  availability: "Available",
  hideFromPrograms: false,
});

const collectionProgram = (id: CollectionId, programs: ProgramsOfCombo[]): Program => {
  const collection = COLLECTION_BY_ID[id];
  if (!collection) throw new Error(`No collection called "${id}".`);
  const { title, kind, summary } = collection;
  const isPass = kind === "pass";
  // Only the Festival Pass has a page of its own; the passes page compares all four.
  const details = isPass && id !== "festival-pass" ? "/memberships" : `/landing/${id}`;
  return {
    ...base(id, title),
    summary,
    details,
    programs,
    ...(isPass ? { isMembership: true } : { isBundle: true, collection: kind }),
    ...(id === "first-open-movies" ? { expiryDate: SEED_DATES.seasonCloses } : {}),
  };
};

const filmProgram = (id: FilmId): Program => {
  const entry = FILM_BY_ID[id];
  if (!entry) throw new Error(`No film called "${id}".`);
  const { title, parts, ...film } = entry;
  const page = FILM_PAGES[id];

  const modules: Record<string, ProgramModule> = {};
  for (const [index, { name, vimeo }] of parts.entries()) {
    modules[`module${index + 1}`] = {
      moduleName: name,
      videos: [{ url: vimeo, videoName: name }],
      // The first line is the tab's heading, the rest its text.
      summary: `By ${formatDirectors(film)}, ${film.year}\n${film.synopsis}`,
    };
  }

  return {
    ...base(id, title),
    posterImgSrc: poster(id),
    details: page ? landing(page) : null,
    availability: parts.length > 0 ? "Available" : "Coming Soon",
    film,
    ...(parts.length > 0 ? { modules } : {}),
  };
};

export const CATALOG: Record<string, Program> = Object.fromEntries(
  [
    ...Object.entries({ ...PASSES, ...BUNDLES }).map(([id, programs]) =>
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- both records are keyed by it
      collectionProgram(id as CollectionId, programs),
    ),
    ...FILM_IDS.map((id) => filmProgram(id)),
  ].map((program) => [program._id, program]),
);

/** The server projected `modules` out of the catalog response. */
const publicView = (program: Program): Program => {
  const copy: Program = { ...program };
  delete copy.modules;
  return copy;
};

export const CATALOG_PUBLIC: Program[] = Object.values(CATALOG).map((program) =>
  publicView(program),
);

/** The three posters on the front page. */
export const FEATURED: Record<1 | 2 | 3, FilmId> = {
  1: "spring",
  2: "coffee-run",
  3: "sintel",
};

/** What every visitor holds. */
export const SEED_GRANTS: Record<string, ProgramsOfUser> = {
  // An active pass at the top of the tree; "same" carries its date all the way down.
  "festival-pass": {
    programId: "festival-pass",
    expiryDate: SEED_DATES.festivalPass,
    isMembership: true,
  },
  // Owned for life, and also part of a season that closes: the better grant has to win.
  "big-buck-bunny": { programId: "big-buck-bunny", expiryDate: "Lifetime Access" },
  // A ticket that has run out. See the three films inside it.
  "two-dimensions": {
    programId: "two-dimensions",
    expiryDate: SEED_DATES.ticketEnded,
    isBundle: true,
  },
};

/** The visitor's confirmed seat at the Sprite Fright premiere, for as long as their pass lasts. */
export const SEED_CUSTOM_EXPIRY: CustomAvailability = { "sprite-fright": "same" };
