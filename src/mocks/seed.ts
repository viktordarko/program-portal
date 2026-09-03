import dayjs from "dayjs";

import type { ProgramModule } from "@/components/ProgramVideos/interfaces";
import { expandMedia } from "@/config/cloudinary";
import type {
  BufferPageProgramInfo,
  CustomAvailability,
  Product,
  Program,
  ProgramsOfCombo,
  ProgramsOfUser,
  YYYYMMDD,
} from "@/interfaces";

/**
 * The demo dataset: the catalog the mock serves to everyone, and the grants every
 * signed-in identity receives.
 *
 * Every date is relative to today, so the active/expired split the grid shows never rots.
 * Every image is a `{{CDN}}` placeholder that `expandMedia` resolves against the configured
 * Cloudinary cloud; README "Assets" lists the public ids to upload.
 *
 * The grants exercise each rule in docs/ACCESS_RULES.md at least once; the comment next to
 * each one says which.
 */

const day = (offset: number): YYYYMMDD => {
  const formatted = dayjs().add(offset, "day").format("YYYY-MM-DD");
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- dayjs formats exactly YYYY-MM-DD
  return formatted as YYYYMMDD;
};

export const SEED_DATES = {
  /** The top-level membership: active for another year. */
  membership: day(365),
  dated: day(90),
  past: day(-30),
  /** What a "default" grant resolves to when the catalog document carries an expiry. */
  catalogDefault: day(180),
  bundleExpired: day(-60),
  retired: day(200),
  stale: day(-10),
  /** Linked into the archive bundle long before it lapsed: readable under Rule 0. */
  legacyAdded: day(-400),
  /** Linked in after the archive bundle lapsed: locked by Rule 0. */
  lateAdded: day(-5),
};

/**
 * Public Vimeo videos standing in for course content. Swap in your own ids; the player
 * accepts a share URL or a bare numeric id.
 */
export const DEMO_VIDEOS = {
  trailer: "76979871",
  lessonA: "1084537",
  lessonB: "76979871",
};

const banner = (n: number) => `{{CDN}}/t_programImage/portal/programs/banner-0${n}`;
const square = (n: number) => `{{CDN}}/t_programImage/portal/programs/square-0${n}`;
const poster = (n: number) => `{{CDN}}/t_programImage/portal/programs/poster-0${n}`;
const WORKBOOK = "{{CDN}}/portal/docs/workbook-sample.pdf";

type Video = ProgramModule["videos"][number];

const video = (videoName: string, url = DEMO_VIDEOS.lessonA): Video => ({ url, videoName });

const lesson = (
  moduleName: string,
  videos: Video[],
  extra: Partial<ProgramModule> = {},
): ProgramModule => ({
  moduleName,
  videos,
  summary: null,
  homework: null,
  workBook: null,
  workBookFr: null,
  ...extra,
});

const standardModules = (topic: string): Record<string, ProgramModule> => ({
  module1: lesson(`${topic}: Foundations`, [video("Lesson 1")], {
    summary: `<p>What ${topic} covers, and how to pace yourself through it.</p>`,
  }),
  module2: lesson(
    `${topic}: Practice`,
    [video("Lesson 2a"), video("Lesson 2b", DEMO_VIDEOS.lessonB)],
    {
      homework: "<p>Apply the first lesson to one real example before moving on.</p>",
    },
  ),
});

/** Every program document starts from this; the catalog below overrides what differs. */
const base = (_id: string, name: string, art: number): Program => ({
  _id,
  name,
  details: undefined,
  registration: undefined,
  videoTrailer: DEMO_VIDEOS.trailer,
  bannerImgSrc: banner(art),
  squareImgSrc: square(art),
  posterImgSrc: poster(art <= 2 ? art : 1),
  availability: "Available",
  hideFromPrograms: false,
});

const link = (programId: string, over: Partial<ProgramsOfCombo> = {}): ProgramsOfCombo => ({
  programId,
  expiryDate: "same",
  availability: "Available",
  ...over,
});

export type SeedProgram = Program & { welcome?: BufferPageProgramInfo };

const RAW_CATALOG: SeedProgram[] = [
  // ── Memberships (ids match src/config/membershipTiers.ts) ─────────────────────────
  {
    ...base("tier-3", "All-Access Membership", 1),
    isMembership: true,
    details: "/landing/tier-3",
    registration: "/landing/tier-3",
    programs: [
      link("bundle-a"),
      link("program-light", { availability: "Now Playing" }),
      link("program-pending-active", { availability: "Pending" }),
      link("program-pending-locked", { availability: "Pending" }),
      link("program-soon", { availability: "Coming Soon" }),
    ],
  },
  {
    ...base("tier-2", "Pro Membership", 2),
    isMembership: true,
    programs: [link("program-b"), link("program-dated")],
  },
  {
    ...base("tier-1", "Starter Membership", 3),
    isMembership: true,
    programs: [link("program-default")],
  },
  {
    ...base("studio-pass", "Studio Pass", 4),
    isMembership: true,
    programs: [link("program-bonus")],
  },

  // ── Bundles ────────────────────────────────────────────────────────────────────────
  {
    // Level 2 of the four-level chain tier-3 → bundle-a → bundle-b → program-a.
    ...base("bundle-a", "Creator Bundle", 5),
    isBundle: true,
    programs: [link("bundle-b"), link("program-lifetime", { availability: "Now Playing" })],
  },
  {
    ...base("bundle-b", "Foundations Bundle", 6),
    isBundle: true,
    programs: [link("program-a", { availability: "Now Playing" }), link("program-hidden")],
  },
  {
    // Owned but lapsed: its date becomes the Rule-0 ceiling for the two links below.
    ...base("bundle-expired", "Archive Bundle", 2),
    isBundle: true,
    programs: [
      link("program-legacy", { addedAt: SEED_DATES.legacyAdded }),
      link("program-late", { addedAt: SEED_DATES.lateAdded }),
    ],
  },
  {
    // Retired from the catalog while still owned: the bundle card disappears, its content stays.
    ...base("bundle-retired", "Retired Bundle", 3),
    isBundle: true,
    availability: "Unavailable",
    programs: [link("program-archive-1")],
  },
  {
    // Lapsed, and it links a program the member also owns for life: the valid grant must win.
    ...base("bundle-stale", "Season Pass", 4),
    isBundle: true,
    programs: [link("program-bonus", { availability: "Now Playing" })],
  },

  // ── Programs ───────────────────────────────────────────────────────────────────────
  {
    ...base("program-a", "Launch Playbook", 1),
    details: "/landing/program-a",
    registration: "/landing/program-a",
    theme: "dark",
    modules: {
      welcomeCall: lesson("Welcome Call", [video("Orientation", DEMO_VIDEOS.lessonB)]),
      module1: lesson("Positioning", [video("Find the angle")], {
        summary: "<p>One video: finishing it marks the module complete on its own.</p>",
      }),
      module2: lesson("Offer Design", [video("Structure"), video("Pricing", DEMO_VIDEOS.lessonB)], {
        summary: "<p>Two videos, a workbook, and homework: every panel of the watch page.</p>",
        homework: "<p>Draft your offer on one page using the workbook prompts.</p>",
        workBook: WORKBOOK,
      }),
      bonusCall1: lesson("Bonus Call", [video("Q&A recording")]),
    },
  },
  {
    // `newDesign` makes the welcome page ask for the extra fields served by /get-welcome-program.
    ...base("program-b", "Brand Studio", 2),
    newDesign: true,
    modules: standardModules("Brand Studio"),
    welcome: {
      backgroundImgSrc: "{{CDN}}/t_landingPage/portal/programs/banner-02",
      imInImgSrc: "{{CDN}}/portal/programs/im-in-01",
      imInDownloadLink: "{{CDN}}/fl_attachment/portal/programs/im-in-01",
    },
  },
  { ...base("program-lifetime", "Evergreen Essentials", 3), modules: standardModules("Evergreen") },
  { ...base("program-dated", "Quarterly Sprint", 4), modules: standardModules("Sprint") },
  { ...base("program-past", "Winter Intensive", 5), modules: standardModules("Intensive") },
  {
    // Owned with expiry "default": resolves to this document's date.
    ...base("program-default", "Default-Expiry Lab", 6),
    expiryDate: SEED_DATES.catalogDefault,
    modules: standardModules("Lab"),
  },
  {
    // Owned with expiry "default" but no date to resolve to: treated as expired.
    ...base("program-default-unresolved", "Unresolved Default", 1),
    modules: standardModules("Unresolved"),
  },
  { ...base("program-pending-active", "Activated Drop", 2), modules: standardModules("Drop") },
  { ...base("program-pending-locked", "Scheduled Drop", 3), modules: standardModules("Drop") },
  { ...base("program-legacy", "Legacy Lessons", 4), modules: standardModules("Legacy") },
  { ...base("program-late", "Late Addition", 5), modules: standardModules("Late") },
  { ...base("program-archive-1", "Archive Lessons", 6), modules: standardModules("Archive") },
  { ...base("program-bonus", "Bonus Sessions", 1), modules: standardModules("Bonus") },
  { ...base("program-soon", "Next Cohort", 2), availability: "Coming Soon" },
  {
    ...base("program-hidden", "Hidden Extras", 3),
    hideFromPrograms: true,
    modules: standardModules("Extras"),
  },
  {
    ...base("program-light", "Light Theme Lab", 4),
    theme: "light",
    modules: standardModules("Light"),
  },
  // Owned, playable, and empty: the watch page gets a 204 and returns to the grid.
  base("program-no-modules", "Empty Shell", 5),
];

const byId = (programs: SeedProgram[]): Record<string, SeedProgram> =>
  Object.fromEntries(programs.map((program) => [program._id, program]));

export const CATALOG: Record<string, SeedProgram> = expandMedia(byId(RAW_CATALOG));

/** The server projected `modules` and the welcome-page fields out of the catalog response. */
const publicView = (program: SeedProgram): Program => {
  const copy: SeedProgram = { ...program };
  delete copy.modules;
  delete copy.welcome;
  return copy;
};

export const CATALOG_PUBLIC: Program[] = Object.values(CATALOG).map((program) =>
  publicView(program),
);

export const WELCOME_FIELDS: Record<string, BufferPageProgramInfo> = Object.fromEntries(
  Object.values(CATALOG).flatMap<[string, BufferPageProgramInfo]>((program) =>
    program.welcome ? [[program._id, program.welcome]] : [],
  ),
);

/** Slot 3 is empty on purpose: the featured strip has to cope with a null. */
export const FEATURED: Record<1 | 2 | 3, string | null> = {
  1: "program-a",
  2: "program-lifetime",
  3: null,
};

/** What every identity owns. Each entry names the rule it is there to exercise. */
export const SEED_GRANTS: Record<string, ProgramsOfUser> = {
  // Active membership at the top of the four-level chain; "same" cascades its date down.
  "tier-3": { programId: "tier-3", expiryDate: SEED_DATES.membership, isMembership: true },
  // Lifetime standalone; also reachable through bundle-a, which must not downgrade it.
  "program-lifetime": { programId: "program-lifetime", expiryDate: "Lifetime Access" },
  // Dated, still valid.
  "program-dated": { programId: "program-dated", expiryDate: SEED_DATES.dated },
  // Dated, lapsed: shows under Past Programs, watch page answers 402.
  "program-past": { programId: "program-past", expiryDate: SEED_DATES.past },
  // "default" resolved from the catalog document.
  "program-default": { programId: "program-default", expiryDate: "default" },
  // "default" with nothing to resolve to.
  "program-default-unresolved": { programId: "program-default-unresolved", expiryDate: "default" },
  // Lapsed bundle: Rule 0 splits its content by `addedAt`.
  "bundle-expired": {
    programId: "bundle-expired",
    expiryDate: SEED_DATES.bundleExpired,
    isBundle: true,
  },
  // Retired document, live grant: content still expands.
  "bundle-retired": { programId: "bundle-retired", expiryDate: SEED_DATES.retired, isBundle: true },
  // Lapsed bundle linking a program also owned for life: duplicate-grant merge.
  "bundle-stale": { programId: "bundle-stale", expiryDate: SEED_DATES.stale, isBundle: true },
  "program-bonus": { programId: "program-bonus", expiryDate: "Lifetime Access" },
  // Playable but without modules: the 204 path.
  "program-no-modules": { programId: "program-no-modules", expiryDate: "Lifetime Access" },
};

/** Activates one of the two Pending links in tier-3; the other stays locked. */
export const SEED_CUSTOM_EXPIRY: CustomAvailability = {
  "program-pending-active": "same",
};

const product = (
  _id: string,
  name: string,
  category: string,
  price: number,
  stock: number,
  description: string,
): Product => ({
  _id,
  name,
  category,
  price,
  stock,
  description,
  imageSource: `{{CDN}}/t_programImage/portal/shop/${_id}`,
  source: `https://example.com/shop/${_id}`,
});

export const PRODUCTS: Product[] = expandMedia([
  product("weekly-planner", "Weekly Planner", "planner", 18, 12, "Undated, one spread per week."),
  product(
    "dot-notebook",
    "Dot-grid Notebook",
    "notebook",
    12,
    30,
    "A5, 160 pages, lay-flat binding.",
  ),
  product("focus-poster", "Focus Poster", "poster", 22, 5, "A2 print of the module-one framework."),
  product("roadmap-poster", "Roadmap Poster", "poster", 24, 0, "A2 print, currently reprinting."),
  product("morning-mug", "Morning Mug", "mug", 14, 40, "Ceramic, 350 ml, dishwasher safe."),
  product("sticker-pack", "Sticker Pack", "sticker", 6, 100, "Eight die-cut vinyl stickers."),
  // Outside the shop's category order on purpose: it has to sort last, not vanish.
  product("canvas-tote", "Canvas Tote", "tote", 20, 15, "Heavy cotton, inside pocket."),
]);
