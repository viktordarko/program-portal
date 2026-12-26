import dayjs from "dayjs";

import type { ProgramModule } from "@/components/ProgramVideos/interfaces";
import { CDN } from "@/config/cloudinary";
import type {
  CustomAvailability,
  Program,
  ProgramsOfCombo,
  ProgramsOfUser,
  YYYYMMDD,
} from "@/interfaces";

/**
 * The rule-coverage dataset: one deliberately artificial program for every branch of
 * docs/ACCESS_RULES.md. It stands in for `@/mocks/seed` in the engine and handler suites
 * (`vi.mock("@/mocks/seed", () => import("../fixtures/catalog"))`), so those tests keep covering
 * each rule however the catalogue visitors see changes. It is never shipped.
 *
 * Same exports as the real seed; every date is relative to today.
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
  ...extra,
});

const standardModules = (topic: string): Record<string, ProgramModule> => ({
  module1: lesson(`${topic}: Foundations`, [video("Lesson 1")], {
    summary: `<p>What ${topic} covers, and how to pace yourself through it.</p>`,
  }),
  module2: lesson(`${topic}: Practice`, [
    video("Lesson 2a"),
    video("Lesson 2b", DEMO_VIDEOS.lessonB),
  ]),
});

/** Every program document starts from this; the catalog below overrides what differs. */
const base = (_id: string, name: string, art: number): Program => ({
  _id,
  name,
  details: null,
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

const RAW_CATALOG: Program[] = [
  // ── Memberships (ids match src/config/membershipTiers.ts) ─────────────────────────
  {
    ...base("tier-3", "All-Access Membership", 1),
    isMembership: true,
    details: "/landing/tier-3",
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
    programs: [
      link("bundle-b"),
      // `Lifetime Access` on the link, not `same`: it must not be downgraded to the parent's
      // date on the way down the tree.
      link("program-lifetime", { availability: "Now Playing", expiryDate: "Lifetime Access" }),
    ],
  },
  {
    ...base("bundle-b", "Foundations Bundle", 6),
    isBundle: true,
    programs: [
      link("program-a", { availability: "Now Playing" }),
      link("program-hidden"),
      // A link to a program that is no longer in the catalog. Both walkers look the child up
      // before using it, and this proves it stays that way.
      link("program-removed"),
    ],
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
    theme: "dark",
    modules: {
      module1: lesson("Positioning", [video("Find the angle")], {
        summary: "<p>One video: finishing it marks the module complete on its own.</p>",
      }),
      module2: lesson("Offer Design", [video("Structure"), video("Pricing", DEMO_VIDEOS.lessonB)], {
        summary: "<p>Two videos: this one is marked complete by hand.</p>",
      }),
    },
  },
  { ...base("program-b", "Brand Studio", 2), modules: standardModules("Brand Studio") },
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

const byId = (programs: Program[]): Record<string, Program> =>
  Object.fromEntries(programs.map((program) => [program._id, program]));

/** Fills in the `{{CDN}}` placeholder the entries below carry. */
const expandMedia = <T>(value: T): T =>
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only string contents change
  JSON.parse(JSON.stringify(value).replaceAll("{{CDN}}", CDN)) as T;

export const CATALOG: Record<string, Program> = expandMedia(byId(RAW_CATALOG));

/** The server projected `modules` out of the catalog response. */
const publicView = (program: Program): Program => {
  const copy: Program = { ...program };
  delete copy.modules;
  return copy;
};

export const CATALOG_PUBLIC: Program[] = Object.values(CATALOG).map((program) =>
  publicView(program),
);

/**
 * Slot 3 is empty on purpose. The original server wrote an empty string, not a null, for an
 * unfilled slot — so that is what the mock sends, and it is the value the featured strip
 * actually has to cope with.
 */
export const FEATURED: Record<1 | 2 | 3, string> = {
  1: "program-a",
  2: "program-lifetime",
  3: "",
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
