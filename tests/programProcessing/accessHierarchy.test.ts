import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import {
  categorizeProgramByExpiry,
  classifyUserProgram,
  getProgramType,
  processUserProgramsForAvailability,
} from "@/components/Reused/handlers/programProcessing";
import type {
  CustomAvailability,
  LoggedInUser,
  Program,
  ProgramsOfCombo,
  ProgramsOfUser,
  YYYYMMDD,
} from "@/interfaces";

// Scenarios below mirror the worked examples in docs/ACCESS_RULES.md, which names
// programProcessing/ as the frontend mirror of these rules.
const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;
const PAST = day(-30);
const FUTURE = day(365);

const program = (over: Partial<Program> & Pick<Program, "_id" | "name">): Program =>
  ({
    availability: "Available",
    hideFromPrograms: false,
    details: undefined,
    registration: undefined,
    videoTrailer: undefined,
    bannerImgSrc: undefined,
    squareImgSrc: undefined,
    posterImgSrc: undefined,
    ...over,
  }) as Program;

const contains = (...entries: Array<[string, Partial<ProgramsOfCombo>]>): ProgramsOfCombo[] =>
  entries.map(
    ([programId, over]) =>
      Object.assign(
        { programId, expiryDate: "same", availability: "Available" },
        over,
      ) as ProgramsOfCombo,
  );

const user = (
  programs: Record<string, ProgramsOfUser>,
  customExpiryDates: CustomAvailability = {},
): LoggedInUser => ({ programs, customExpiryDates }) as LoggedInUser;

const owns = (programId: string, expiryDate: ProgramsOfUser["expiryDate"]): ProgramsOfUser => ({
  programId,
  expiryDate,
});

describe("getProgramType", () => {
  it.each([
    ["Membership", { isMembership: true }],
    ["Bundle", { isBundle: true }],
    ["Program", {}],
  ])("classifies %o", (expected, flags) => {
    expect(getProgramType(program({ _id: "p", name: "P", ...flags }))).toBe(expected);
  });

  it("prefers Membership when a program is flagged as both", () => {
    expect(
      getProgramType(program({ _id: "p", name: "P", isMembership: true, isBundle: true })),
    ).toBe("Membership");
  });
});

describe("categorizeProgramByExpiry", () => {
  it.each([
    ["Membership", "membership"],
    ["Bundle", "bundle"],
  ] as const)("routes a %o into its own bucket regardless of expiry", (type, bucket) => {
    expect(categorizeProgramByExpiry(owns("p", FUTURE), type, true)).toBe(bucket);
  });

  it("buckets a lifetime program as lifetime even when flagged expired", () => {
    expect(categorizeProgramByExpiry(owns("p", "Lifetime Access"), "Program", true)).toBe(
      "lifetime",
    );
  });

  it.each([
    [true, "expired"],
    [false, "nonExpired"],
  ])("buckets a dated program by isExpired=%o", (isExpired, bucket) => {
    expect(categorizeProgramByExpiry(owns("p", FUTURE), "Program", isExpired)).toBe(bucket);
  });
});

describe("classifyUserProgram", () => {
  it("reports an owned, unexpired standalone program as available", () => {
    // docs/ACCESS_RULES.md Example 1: simple standalone program
    expect(
      classifyUserProgram({
        program: program({ _id: "intro", name: "Intro Course" }),
        userProgram: owns("intro", FUTURE),
        customExpiryDates: {},
      }),
    ).toMatchObject({ programType: "Program", isExpired: false, availability: "Available" });
  });

  it("reports an owned but lapsed program as expired", () => {
    expect(
      classifyUserProgram({
        program: program({ _id: "intro", name: "Intro Course" }),
        userProgram: owns("intro", PAST),
        customExpiryDates: {},
      }),
    ).toMatchObject({ isExpired: true, resolvedExpiryDate: PAST });
  });
});

describe("processUserProgramsForAvailability", () => {
  it("returns nothing for a user who owns nothing", () => {
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(user({}), {});
    expect(sortedAllValidProgramInfo).toEqual({});
  });

  it("ignores an owned id that is not in the catalog", () => {
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ ghost: owns("ghost", FUTURE) }),
      {},
    );
    expect(sortedAllValidProgramInfo).toEqual({});
  });

  it("unwraps a single-level bundle so the child becomes reachable", () => {
    // Example 2: bundle owned to FUTURE, child inherits via "same"
    const catalog = {
      bundle: program({
        _id: "bundle",
        name: "Sample Bundle",
        isBundle: true,
        programs: contains(["intro", {}]),
      }),
      intro: program({ _id: "intro", name: "Intro Course" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ bundle: owns("bundle", FUTURE) }),
      catalog,
    );

    expect(Object.keys(sortedAllValidProgramInfo).toSorted()).toEqual(["bundle", "intro"]);
    expect(sortedAllValidProgramInfo.intro).toMatchObject({ isExpired: false });
  });

  it('resolves a nested "same" chain down through several levels', () => {
    // Example 4: membership -> library -> bundle -> program, all inheriting "same"
    const catalog = {
      membership: program({
        _id: "membership",
        name: "Premium Membership",
        isMembership: true,
        programs: contains(["library", {}]),
      }),
      library: program({
        _id: "library",
        name: "The Library",
        isBundle: true,
        programs: contains(["intro", {}]),
      }),
      intro: program({ _id: "intro", name: "Intro Course" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ membership: owns("membership", FUTURE) }),
      catalog,
    );

    expect(Object.keys(sortedAllValidProgramInfo)).toContain("library");
    expect(sortedAllValidProgramInfo.library).toMatchObject({ isExpired: false });
  });

  it("keeps a Pending child listed but locked when it has no custom activation date", () => {
    // Example 5: pending content stays locked until customExpiryDates activates it. It stays
    // in the map rather than vanishing, so the UI can render it greyed out instead of hiding it.
    const catalog = {
      bundle: program({
        _id: "bundle",
        name: "Sample Bundle",
        isBundle: true,
        programs: contains(["pendingChild", { availability: "Pending" }]),
      }),
      pendingChild: program({ _id: "pendingChild", name: "Pending Child" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ bundle: owns("bundle", FUTURE) }),
      catalog,
    );

    expect(sortedAllValidProgramInfo.pendingChild).toMatchObject({
      availability: "Unavailable",
      isExpired: true,
    });
  });

  it("unlocks a Pending child once a custom activation date is present", () => {
    const catalog = {
      bundle: program({
        _id: "bundle",
        name: "Sample Bundle",
        isBundle: true,
        programs: contains(["pendingChild", { availability: "Pending" }]),
      }),
      pendingChild: program({ _id: "pendingChild", name: "Pending Child" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ bundle: owns("bundle", FUTURE) }, { pendingChild: FUTURE }),
      catalog,
    );

    expect(sortedAllValidProgramInfo.pendingChild).toMatchObject({
      availability: "Available",
      isExpired: false,
    });
  });

  it("never includes a child the catalog marks Unavailable", () => {
    const catalog = {
      bundle: program({
        _id: "bundle",
        name: "Sample Bundle",
        isBundle: true,
        programs: contains(["retired", {}]),
      }),
      retired: program({ _id: "retired", name: "Retired", availability: "Unavailable" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ bundle: owns("bundle", FUTURE) }),
      catalog,
    );

    expect(sortedAllValidProgramInfo.retired).toBeUndefined();
  });

  it('orders the result by name, ignoring a leading "The "', () => {
    const catalog = {
      zenith: program({ _id: "zenith", name: "Zenith" }),
      library: program({ _id: "library", name: "The Library" }),
      alpha: program({ _id: "alpha", name: "Alpha" }),
    };
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({
        zenith: owns("zenith", FUTURE),
        library: owns("library", FUTURE),
        alpha: owns("alpha", FUTURE),
      }),
      catalog,
    );

    expect(Object.keys(sortedAllValidProgramInfo)).toEqual(["alpha", "library", "zenith"]);
  });
});

describe("a parent whose catalog record is Unavailable", () => {
  // "Unavailable" on a program *document* is a catalog/display state, not an entitlement
  // one. filterParentProgramValidity drops such a combo from the browsable parent list —
  // it is retired from sale — but the member still owns it and the server still serves its
  // contents: the watch route never reads a document's availability at
  // all, only the combo link's ("Available" | "Pending"). So the children must stay
  // reachable, and the parent's expiry must still establish the Rule 0 ceiling for them.
  const catalog = {
    retiredmembership: program({
      _id: "retiredmembership",
      name: "Retired Membership",
      isMembership: true,
      availability: "Unavailable",
      programs: contains([
        "includedcontent",
        { expiryDate: "Lifetime Access", availability: "Available" },
      ]),
    }),
    includedcontent: program({ _id: "includedcontent", name: "Included Content" }),
  };

  const result = () =>
    processUserProgramsForAvailability(
      user({ retiredmembership: owns("retiredmembership", FUTURE) }),
      catalog,
    );

  it("is itself excluded from the browsable parent list", () => {
    expect(result().sortedParentPrograms.retiredmembership).toBeUndefined();
  });

  it("still grants its children, matching what the server serves", () => {
    expect(
      result().sortedAllValidProgramInfo.includedcontent?.isExpired,
      "the member owns this and the server would serve it; hiding it locks them out",
    ).toBe(false);
  });
});

describe("a program reachable through two combo paths", () => {
  // The member holds one membership that links the same program twice: once directly
  // with Lifetime Access, and once through a stale bundle whose link expired years ago
  // but is still tagged "Now Playing". Whichever is processed second used to win.
  const catalog = {
    testmembership: program({
      _id: "testmembership",
      name: "Test Membership",
      isMembership: true,
      programs: contains(
        ["bonusvideo", { expiryDate: "Lifetime Access", availability: "Available" }],
        ["oldbundle", { expiryDate: "same", availability: "Available" }],
      ),
    }),
    oldbundle: program({
      _id: "oldbundle",
      name: "Old Bundle",
      isBundle: true,
      programs: contains(["bonusvideo", { expiryDate: PAST, availability: "Now Playing" }]),
    }),
    bonusvideo: program({ _id: "bonusvideo", name: "Bonus Video" }),
  };

  it("keeps the grant that actually gives access, whichever order the paths resolve in", () => {
    const { sortedAllValidProgramInfo } = processUserProgramsForAvailability(
      user({ testmembership: owns("testmembership", FUTURE) }),
      catalog,
    );
    expect(
      sortedAllValidProgramInfo.bonusvideo?.isExpired,
      "an expired duplicate path must not revoke a valid Lifetime Access grant",
    ).toBe(false);
  });
});

describe("an expired parent still granting some of its contents", () => {
  // A worked scenario: a combo that expired yesterday, holding
  // three programs. Rule 0 says an expired parent establishes an access ceiling at its
  // expiry date, and anything linked into it *after* that date is locked out even if the
  // link itself says Lifetime Access.
  const YESTERDAY = day(-1);

  const catalog = {
    expiredcombo: program({
      _id: "expiredcombo",
      name: "Expired Combo",
      isBundle: true,
      programs: contains(
        ["inheritschild", { expiryDate: "same", availability: "Available" }],
        [
          "lifetimebefore",
          { expiryDate: "Lifetime Access", availability: "Available", addedAt: day(-90) },
        ],
        [
          "lifetimeafter",
          { expiryDate: "Lifetime Access", availability: "Available", addedAt: day(0) },
        ],
      ),
    }),
    inheritschild: program({ _id: "inheritschild", name: "Inherits Child" }),
    lifetimebefore: program({ _id: "lifetimebefore", name: "Lifetime Before" }),
    lifetimeafter: program({ _id: "lifetimeafter", name: "Lifetime After" }),
  };

  const videos = processUserProgramsForAvailability(
    user({ expiredcombo: owns("expiredcombo", YESTERDAY) }),
    catalog,
  ).sortedAllValidProgramInfo;

  it('denies a child whose expiry is "same" as the expired parent', () => {
    expect(videos.inheritschild?.isExpired).toBe(true);
  });

  it("grants a Lifetime Access child that was already in the combo", () => {
    expect(
      videos.lifetimebefore?.isExpired,
      "an expired parent does not revoke lifetime content the member already had",
    ).toBe(false);
  });

  it("denies a Lifetime Access child added after the parent expired", () => {
    expect(
      videos.lifetimeafter?.isExpired,
      "Rule 0: content linked in after the ceiling date is out of reach regardless of its own expiry",
    ).toBe(true);
  });
});

describe("a parent that is both retired from the catalog and expired", () => {
  // The intersection that had no coverage, and the reason the ceiling is now resolved from
  // the ownership record. The parent is absent from allValidPrograms (catalog says
  // "Unavailable"), so looking the ceiling up there yielded `undefined` — "unexpired
  // parent, no ceiling" — and Rule 0 stopped applying to every child underneath. These
  // members would have been shown content the server answers with an access denial.
  const YESTERDAY = day(-1);

  const catalog = {
    retiredcombo: program({
      _id: "retiredcombo",
      name: "Retired Combo",
      isBundle: true,
      availability: "Unavailable",
      programs: contains(
        [
          "ownedbefore",
          { expiryDate: "Lifetime Access", availability: "Available", addedAt: day(-90) },
        ],
        [
          "addedafter",
          { expiryDate: "Lifetime Access", availability: "Available", addedAt: day(0) },
        ],
      ),
    }),
    ownedbefore: program({ _id: "ownedbefore", name: "Owned Before" }),
    addedafter: program({ _id: "addedafter", name: "Added After" }),
  };

  const videos = processUserProgramsForAvailability(
    user({ retiredcombo: owns("retiredcombo", YESTERDAY) }),
    catalog,
  ).sortedAllValidProgramInfo;

  it("still grants lifetime content the member already had", () => {
    expect(videos.ownedbefore?.isExpired).toBe(false);
  });

  it("applies the post-expiry ceiling even though the parent is not in the valid list", () => {
    expect(
      videos.addedafter?.isExpired,
      "the ceiling has to come from the ownership record, not from a list this parent is absent from",
    ).toBe(true);
  });
});
