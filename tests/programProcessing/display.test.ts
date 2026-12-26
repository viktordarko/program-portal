import { describe, expect, it } from "vitest";

import {
  buildProgramDetails,
  processUserProgramsForDisplay,
} from "@/components/Reused/handlers/programProcessing";
import type { LoggedInUser, ModifiedProgramWithExpiryDetails } from "@/interfaces";
import { formatDay } from "@/utilities/formatDay";

import { CATALOG, SEED_CUSTOM_EXPIRY, SEED_DATES, SEED_GRANTS } from "../fixtures/catalog";

/**
 * The profile page's "Current programs" / "Past programs" tabs. They run on a catalogue made for
 * the rules, with a grant for every bucket, so the programme can change without touching them.
 */
const USER = {
  programs: SEED_GRANTS,
  customExpiryDates: SEED_CUSTOM_EXPIRY,
} as LoggedInUser;

const buckets = processUserProgramsForDisplay(USER, CATALOG);

const ids = (list: ModifiedProgramWithExpiryDetails[]) => list.map((entry) => entry._id);

const child = (
  parent: ModifiedProgramWithExpiryDetails,
  id: string,
): ModifiedProgramWithExpiryDetails => {
  const found = parent.programs?.find((entry) => entry._id === id);
  if (!found) throw new Error(`${parent._id} does not contain ${id}`);
  return found;
};

const only = (list: ModifiedProgramWithExpiryDetails[]): ModifiedProgramWithExpiryDetails => {
  const [first] = list;
  if (!first || list.length !== 1)
    throw new Error(`expected exactly one entry, got ${list.length}`);
  return first;
};

describe("processUserProgramsForDisplay: buckets", () => {
  it("puts the active membership in its own bucket", () => {
    expect(ids(buckets.nonExpiredMemberships)).toEqual(["tier-3"]);
    expect(buckets.expiredMemberships).toEqual([]);
  });

  it("separates lapsed bundles from active ones", () => {
    // Nothing seeds a directly owned, still-valid bundle: the active bundles a member has
    // arrive through tier-3 and are rendered nested inside it. An empty bucket renders
    // nothing, so this is a gap in the demo data, not in the component.
    expect(ids(buckets.expiredCombos)).toEqual(["bundle-expired", "bundle-stale"]);
    expect(buckets.nonExpiredCombos).toEqual([]);
  });

  it("splits standalone programs by expiry", () => {
    expect(ids(buckets.nonExpiredPrograms)).toEqual(["program-default", "program-dated"]);
    expect(ids(buckets.expiredPrograms)).toEqual(["program-default-unresolved", "program-past"]);
  });

  it("keeps lifetime grants out of the dated buckets", () => {
    expect(ids(buckets.lifetimeAccessPrograms)).toEqual([
      "program-bonus",
      "program-no-modules",
      "program-lifetime",
    ]);
  });

  it("drops a grant whose catalog record was retired", () => {
    // bundle-retired is owned and unexpired, but the catalog marks it Unavailable: the card
    // disappears from the profile even though its content stays reachable on the grid.
    const everywhere = Object.values(buckets).flatMap((list) => ids(list));
    expect(everywhere).not.toContain("bundle-retired");
    expect(SEED_GRANTS["bundle-retired"]).toBeDefined();
  });

  it("shows every grant that survived exactly once", () => {
    const everywhere = Object.values(buckets).flatMap((list) => ids(list));
    expect(new Set(everywhere).size).toBe(everywhere.length);
    expect(everywhere).toHaveLength(Object.keys(SEED_GRANTS).length - 1);
  });

  it("resolves a 'default' grant against the catalog document", () => {
    const [resolved] = buckets.nonExpiredPrograms;
    expect(resolved?._id).toBe("program-default");
    expect(resolved?.expiryDate).toBe(SEED_DATES.catalogDefault);
    expect(resolved?.expiryText).toBe(`Open until ${formatDay(SEED_DATES.catalogDefault)}`);
  });

  it("expires a 'default' grant that has nothing to resolve against", () => {
    const [unresolved] = buckets.expiredPrograms;
    expect(unresolved?._id).toBe("program-default-unresolved");
    expect(unresolved?.expiryDate).toBe("default");
    expect(unresolved?.isExpired).toBe(true);
  });
});

describe("buildProgramDetails: nesting", () => {
  const membership = only(buckets.nonExpiredMemberships);

  it("expands the four-level chain to its leaf", () => {
    const bundleA = child(membership, "bundle-a");
    const bundleB = child(bundleA, "bundle-b");
    const programA = child(bundleB, "program-a");
    expect(programA.programs).toBeUndefined();
    expect(programA.isExpired).toBe(false);
  });

  it("cascades the membership date down every 'same' link", () => {
    const bundleA = child(membership, "bundle-a");
    expect(membership.expiryDate).toBe(SEED_DATES.membership);
    expect(bundleA.expiryDate).toBe(SEED_DATES.membership);
    expect(child(child(bundleA, "bundle-b"), "program-a").expiryDate).toBe(SEED_DATES.membership);
  });

  it("tells the member the same date at every level", () => {
    const label = `Open until ${formatDay(SEED_DATES.membership)}`;
    expect(membership.expiryText).toBe(label);
    expect(child(membership, "bundle-a").expiryText).toBe(label);
  });

  it("does not downgrade a lifetime link to its parent's date", () => {
    // The most common link shape there was. Resolving it to the membership's date
    // would quietly take a lifetime purchase away when the membership lapses.
    const nested = child(child(membership, "bundle-a"), "program-lifetime");
    expect(nested.expiryDate).toBe("Lifetime Access");
    expect(nested.expiryText).toBe("Yours to keep");
    expect(ids(buckets.lifetimeAccessPrograms)).toContain("program-lifetime");
  });

  it("drops a link to a program that is no longer in the catalog", () => {
    const bundleB = child(child(membership, "bundle-a"), "bundle-b");
    expect(ids(bundleB.programs ?? [])).toEqual(["program-hidden", "program-a"]);
  });

  it("shows an activated Pending link and hides the one still waiting", () => {
    expect(ids(membership.programs ?? [])).toContain("program-pending-active");
    expect(ids(membership.programs ?? [])).not.toContain("program-pending-locked");
  });

  it("keeps a Coming Soon link visible", () => {
    // The card renders disabled rather than vanishing: a member should see what is queued.
    expect(ids(membership.programs ?? [])).toContain("program-soon");
  });

  it("sorts siblings by name", () => {
    const names = (membership.programs ?? []).map((entry) => entry.name);
    expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b)));
  });
});

describe("buildProgramDetails: post-expiry lock", () => {
  const archive = buckets.expiredCombos.find((combo) => combo._id === "bundle-expired");

  it("keeps content linked before the bundle lapsed", () => {
    expect(archive).toBeDefined();
    expect(ids(archive?.programs ?? [])).toContain("program-legacy");
  });

  it("drops content linked after the bundle lapsed", () => {
    expect(ids(archive?.programs ?? [])).not.toContain("program-late");
  });

  it("stops locking once the ceiling is lifted", () => {
    // Same bundle, same links, told it has not expired: Rule 0 needs a ceiling to apply,
    // so the late addition comes back.
    const bundle = CATALOG["bundle-expired"];
    const grant = SEED_GRANTS["bundle-expired"];
    if (!bundle || !grant) throw new Error("seed no longer carries bundle-expired");

    const unlocked = buildProgramDetails({
      allPrograms: CATALOG,
      customExpiryDates: SEED_CUSTOM_EXPIRY,
      program: bundle,
      userProgram: { ...grant, expiryDate: SEED_DATES.membership },
      expiryDate: SEED_DATES.membership,
      isExpired: false,
    });

    expect(ids(unlocked.programs ?? [])).toEqual(["program-late", "program-legacy"]);
  });
});
