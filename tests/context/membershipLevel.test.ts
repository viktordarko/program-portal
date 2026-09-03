import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { ACCESS_GATE } from "@/config/accessGate";
import { MEMBERSHIP_TIERS } from "@/config/membershipTiers";
import { handleMembershipLevel } from "@/context/handleMembershipLevel";
import type { ProgramsOfUser, YYYYMMDD } from "@/interfaces";

const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;

const owns = (
  programId: string,
  expiryDate: ProgramsOfUser["expiryDate"],
): Record<string, ProgramsOfUser> => ({
  [programId]: { programId, expiryDate, isMembership: true },
});

// Derived from the config rather than hardcoded, so re-tiering the ladder cannot silently
// change what "highest" and "below the gate" mean in these assertions.
const tiered = MEMBERSHIP_TIERS.filter((tier) => tier.level !== null).toSorted(
  (a, b) => (b.level ?? 0) - (a.level ?? 0),
);
const top = tiered[0];
const bottom = tiered.at(-1);
if (!top || !bottom || top.level === null || bottom.level === null) {
  throw new Error("membershipLevel tests need at least one tiered membership in the config");
}
const gateLevel = ACCESS_GATE.requirement.level;

describe("handleMembershipLevel", () => {
  it("has a config the gate can be satisfied by and fallen short of", () => {
    expect(top.level).toBeGreaterThanOrEqual(gateLevel);
    expect(bottom.level).toBeLessThan(gateLevel);
  });

  it("recognises a membership carrying the default expiry", () => {
    // Regression guard. This used to be a raw `dayjs(expiryDate).isSameOrAfter(...)`
    // that only special-cased "Lifetime Access". `dayjs("default")` is an Invalid Date,
    // so every comparison came back false and a paying member silently dropped to level
    // 0 — losing the tier-gated navigation in Header/Sections and MobileMenu. "default"
    // is a legal ProgramsOfUser expiry: the type excludes only "same" and null.
    const { level, isAuthorized } = handleMembershipLevel({
      userPrograms: owns(top.id, "default"),
    });
    expect(level, "an unresolved expiry is not an expired one").toBe(top.level);
    expect(isAuthorized).toBe(true);
  });

  it.each([["Lifetime Access" as const], [day(30)], [day(0)]])(
    "keeps a membership whose expiry is %s",
    (expiryDate) => {
      expect(handleMembershipLevel({ userPrograms: owns(top.id, expiryDate) }).level).toBe(
        top.level,
      );
    },
  );

  it("drops a membership that has genuinely expired", () => {
    const result = handleMembershipLevel({ userPrograms: owns(top.id, day(-1)) });
    expect(result.level).toBe(0);
    expect(result.isAuthorized).toBe(false);
  });

  it("takes the highest level when the member holds several", () => {
    expect(
      handleMembershipLevel({
        userPrograms: { ...owns(bottom.id, "Lifetime Access"), ...owns(top.id, day(30)) },
      }).level,
    ).toBe(top.level);
  });

  it("ignores a non-membership program", () => {
    expect(
      handleMembershipLevel({
        userPrograms: { [top.id]: { programId: top.id, expiryDate: "Lifetime Access" } },
      }).level,
    ).toBe(0);
  });

  it("is unauthorized below the required level", () => {
    const { level, isAuthorized } = handleMembershipLevel({
      userPrograms: owns(bottom.id, "Lifetime Access"),
    });
    expect(level).toBe(bottom.level);
    expect(isAuthorized, `the gate requires level ${gateLevel}`).toBe(false);
  });
});
