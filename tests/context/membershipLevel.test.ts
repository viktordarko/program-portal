import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { handleMembershipLevel } from "@/context/handleMembershipLevel";
import type { ProgramsOfUser, YYYYMMDD } from "@/interfaces";

const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;

const owns = (
  programId: string,
  expiryDate: ProgramsOfUser["expiryDate"],
): Record<string, ProgramsOfUser> => ({
  [programId]: { programId, expiryDate, isMembership: true },
});

describe("handleMembershipLevel", () => {
  it("recognises a membership carrying the default expiry", () => {
    // Regression guard. This used to be a raw `dayjs(expiryDate).isSameOrAfter(...)`
    // that only special-cased "Lifetime Access". `dayjs("default")` is an Invalid Date,
    // so every comparison came back false and a paying member silently dropped to level
    // 0 — losing the tier-gated navigation in Header/Sections and MobileMenu. "default"
    // is a legal ProgramsOfUser expiry: the type excludes only "same" and null.
    const { level, isAuthorized } = handleMembershipLevel({
      userPrograms: owns("tier3", "default"),
    });
    expect(level, "an unresolved expiry is not an expired one").toBe(3);
    expect(isAuthorized).toBe(true);
  });

  it.each([
    ["Lifetime Access" as const, 3],
    [day(30), 3],
    [day(0), 3],
  ])("keeps a membership whose expiry is %s", (expiryDate, expected) => {
    expect(handleMembershipLevel({ userPrograms: owns("tier3", expiryDate) }).level).toBe(expected);
  });

  it("drops a membership that has genuinely expired", () => {
    const result = handleMembershipLevel({ userPrograms: owns("tier3", day(-1)) });
    expect(result.level).toBe(0);
    expect(result.isAuthorized).toBe(false);
  });

  it("takes the highest level when the member holds several", () => {
    expect(
      handleMembershipLevel({
        userPrograms: { ...owns("tier1", "Lifetime Access"), ...owns("tier3", day(30)) },
      }).level,
    ).toBe(3);
  });

  it("ignores a non-membership program", () => {
    expect(
      handleMembershipLevel({
        userPrograms: { tier3: { programId: "tier3", expiryDate: "Lifetime Access" } },
      }).level,
    ).toBe(0);
  });

  it("is unauthorized below the required level", () => {
    const { level, isAuthorized } = handleMembershipLevel({
      userPrograms: owns("tier1", "Lifetime Access"),
    });
    expect(level).toBe(1);
    expect(isAuthorized, "the gate requires level 3").toBe(false);
  });
});
