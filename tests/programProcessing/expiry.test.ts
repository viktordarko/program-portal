import dayjs from "dayjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  determineAvailabilityAndExpiry,
  determineChildAvailability,
  establishCeiling,
  isExpiryValid,
} from "@/components/Reused/handlers/programProcessing";
import type { CustomAvailability, ProgramsOfUser, YYYYMMDD } from "@/interfaces";

// Dates are computed relative to today so this suite cannot rot into a false pass.
const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;
const PAST = day(-30);
const RECENT_PAST = day(-1);
const TODAY = day(0);
const FUTURE = day(30);

const userProgram = (expiryDate: ProgramsOfUser["expiryDate"]): ProgramsOfUser => ({
  programId: "parent",
  expiryDate,
});

describe("isExpiryValid", () => {
  it("treats Lifetime Access as valid and never expired", () => {
    expect(isExpiryValid({ expiryDate: "Lifetime Access" })).toEqual({
      isValid: true,
      isExpired: false,
      inheritsExpiryFromParent: false,
    });
  });

  it('flags "same" as inheriting, and does not judge expiry on its own', () => {
    expect(isExpiryValid({ expiryDate: "same" })).toEqual({
      isValid: true,
      isExpired: false,
      inheritsExpiryFromParent: true,
    });
  });

  it('treats "default" as valid and unexpired until it is resolved elsewhere', () => {
    expect(isExpiryValid({ expiryDate: "default" })).toEqual({
      isValid: true,
      isExpired: false,
      inheritsExpiryFromParent: false,
    });
  });

  it("expires a past date", () => {
    expect(isExpiryValid({ expiryDate: PAST })).toMatchObject({ isValid: true, isExpired: true });
  });

  it("does not expire a future date", () => {
    expect(isExpiryValid({ expiryDate: FUTURE })).toMatchObject({
      isValid: true,
      isExpired: false,
    });
  });

  it("grants the whole of the expiry day itself", () => {
    // comparison is isSameOrAfter at day granularity, so access lasts through the final day
    expect(isExpiryValid({ expiryDate: TODAY })).toMatchObject({ isExpired: false });
  });

  it("treats an unparseable date as invalid and expired", () => {
    expect(isExpiryValid({ expiryDate: "not-a-date" as YYYYMMDD })).toMatchObject({
      isValid: false,
      isExpired: true,
    });
  });
});

describe("establishCeiling", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("propagates the existing ceiling when the parent is not expired", () => {
    expect(
      establishCeiling({ isExpired: false, resolvedExpiryDate: PAST, existingCeiling: FUTURE }),
    ).toBe(FUTURE);
  });

  it("adopts the parent's finite date as the new ceiling when the parent is expired", () => {
    expect(establishCeiling({ isExpired: true, resolvedExpiryDate: PAST })).toBe(PAST);
  });

  it.each(["Lifetime Access", "same", "default"] as const)(
    "keeps the existing ceiling when an expired parent resolves to %o, which cannot bound anything",
    (resolvedExpiryDate) => {
      expect(
        establishCeiling({ isExpired: true, resolvedExpiryDate, existingCeiling: FUTURE }),
      ).toBe(FUTURE);
    },
  );

  it("warns about the inconsistent state of an expired lifetime program", () => {
    establishCeiling({ isExpired: true, resolvedExpiryDate: "Lifetime Access" });
    expect(console.warn).toHaveBeenCalledWith(
      "Inconsistent state: lifetime program marked expired",
    );
  });
});

describe("determineAvailabilityAndExpiry", () => {
  const base = {
    programId: "target",
    userProgram: userProgram(FUTURE),
    customExpiryDates: {} as CustomAvailability,
  };

  describe("Priority 0 — post-expiry content lock", () => {
    it("blocks content added after an expired ancestor's ceiling", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "Lifetime Access",
          accessCeilingDate: PAST,
          linkAddedAt: RECENT_PAST,
        }),
      ).toMatchObject({ availability: "Unavailable", isExpired: true });
    });

    it("allows content added before the ceiling", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "Lifetime Access",
          accessCeilingDate: RECENT_PAST,
          linkAddedAt: PAST,
        }),
      ).toMatchObject({ availability: "Available", isExpired: false });
    });

    it("lets legacy content with no addedAt through the lock", () => {
      // documented in docs/ACCESS_RULES.md: missing addedAt = legacy content, proceeds
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "Lifetime Access",
          accessCeilingDate: PAST,
        }),
      ).toMatchObject({ availability: "Available", isExpired: false });
    });

    it("does not lock when there is no ceiling at all", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "Lifetime Access",
          linkAddedAt: FUTURE,
        }),
      ).toMatchObject({ availability: "Available", isExpired: false });
    });
  });

  describe("Priority 2 — pending activation", () => {
    it("hides a Pending program that has no custom activation date", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Pending",
          expiryDate: "Lifetime Access",
        }),
      ).toMatchObject({ availability: "Unavailable", isExpired: true });
    });

    it("activates a Pending program using its custom expiry date", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Pending",
          expiryDate: "Lifetime Access",
          customExpiryDates: { target: FUTURE },
        }),
      ).toMatchObject({ availability: "Available", isExpired: false });
    });

    it('inherits the parent expiry when the custom date is "same"', () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Pending",
          expiryDate: "Lifetime Access",
          customExpiryDates: { target: "same" },
          parentExpiryDate: PAST,
        }),
      ).toMatchObject({ isExpired: true, resolvedExpiryDate: PAST });
    });

    it("expires a Pending program whose custom date has passed", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Pending",
          expiryDate: "Lifetime Access",
          customExpiryDates: { target: PAST },
        }),
      ).toMatchObject({ isExpired: true });
    });
  });

  describe("Priority 3 — expiry resolution", () => {
    it('resolves "default" from the program document expiry', () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "default",
          programDefaultExpiry: FUTURE,
        }),
      ).toMatchObject({ isExpired: false, resolvedExpiryDate: FUTURE });
    });

    it('treats an unresolvable "default" as expired rather than granting access', () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "default",
        }),
      ).toMatchObject({ isExpired: true, resolvedExpiryDate: "default" });
    });

    it('resolves "same" from parentExpiryDate when present', () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "same",
          parentExpiryDate: FUTURE,
        }),
      ).toMatchObject({ isExpired: false, resolvedExpiryDate: FUTURE });
    });

    it('falls back to the user\'s own program expiry when "same" has no parentExpiryDate', () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          userProgram: userProgram(PAST),
          availability: "Available",
          expiryDate: "same",
        }),
      ).toMatchObject({ isExpired: true, resolvedExpiryDate: PAST });
    });

    it("trusts an explicit parentIsExpired over re-deriving it from the date", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Available",
          expiryDate: "same",
          parentExpiryDate: FUTURE,
          parentIsExpired: true,
        }),
      ).toMatchObject({ isExpired: true });
    });

    it("preserves a non-Available availability through resolution", () => {
      expect(
        determineAvailabilityAndExpiry({
          ...base,
          availability: "Coming Soon",
          expiryDate: FUTURE,
        }),
      ).toMatchObject({ availability: "Coming Soon", isExpired: false });
    });
  });
});

describe("determineChildAvailability", () => {
  it("defaults a child with no stated availability to Available", () => {
    expect(
      determineChildAvailability({
        included: { programId: "child", expiryDate: FUTURE } as never,
        program: { expiryDate: FUTURE } as never,
        userProgram: userProgram(FUTURE),
        customExpiryDates: {} as CustomAvailability,
      }),
    ).toMatchObject({ availability: "Available", isExpired: false });
  });

  it("passes the child's addedAt into the post-expiry lock", () => {
    expect(
      determineChildAvailability({
        included: {
          programId: "child",
          expiryDate: "Lifetime Access",
          availability: "Available",
          addedAt: RECENT_PAST,
        } as never,
        program: {} as never,
        userProgram: userProgram(FUTURE),
        customExpiryDates: {} as CustomAvailability,
        accessCeilingDate: PAST,
      }),
    ).toMatchObject({ availability: "Unavailable", isExpired: true });
  });
});

/**
 * The resolution order for a Pending link activated by `customExpiryDates`, which is easy to
 * misread in docs/ACCESS_RULES.md. `"default"` does NOT mean "jump straight to the
 * program document" — it means "defer to the next level down", and only a level that is
 * itself `"default"` continues the fall-through:
 *
 *   custom concrete date  →  wins outright
 *   custom "default"      →  the combo link's own date
 *   link also "default"   →  the program document's own expiryDate
 *
 * Written as a guard against a future "fix" that collapses the middle step.
 */
describe('the "default" fall-through chain for a pending link', () => {
  const PROGRAM_DOC = day(10);
  const LINK = day(20);
  const CUSTOM = day(40);

  const resolve = (linkExpiry: "default" | YYYYMMDD, custom: CustomAvailability) =>
    determineAvailabilityAndExpiry({
      programId: "programA",
      availability: "Pending",
      expiryDate: linkExpiry,
      userProgram: userProgram(FUTURE),
      customExpiryDates: custom,
      programDefaultExpiry: PROGRAM_DOC,
    });

  it("uses the combo link's own date when the custom entry says default", () => {
    expect(
      resolve(LINK, { programA: "default" }).resolvedExpiryDate,
      "custom default defers to the link, not straight to the program document",
    ).toBe(LINK);
  });

  it("falls through to the program document when the link also says default", () => {
    expect(
      resolve("default", { programA: "default" }).resolvedExpiryDate,
      "two defaults in a row is what reaches the program document",
    ).toBe(PROGRAM_DOC);
  });

  it("lets a concrete custom date beat the link's date", () => {
    expect(resolve(LINK, { programA: CUSTOM }).resolvedExpiryDate).toBe(CUSTOM);
  });

  it("resolves a link-level default to the program document with no custom entry involved", () => {
    // Not a pending link: this is the plain Rule 4 "default" case, for contrast.
    expect(
      determineAvailabilityAndExpiry({
        programId: "programA",
        availability: "Available",
        expiryDate: "default",
        userProgram: userProgram(FUTURE),
        customExpiryDates: {},
        programDefaultExpiry: PROGRAM_DOC,
      }).resolvedExpiryDate,
    ).toBe(PROGRAM_DOC);
  });

  it("denies a pending link with no custom entry at all", () => {
    expect(resolve(LINK, {})).toMatchObject({
      availability: "Unavailable",
      isExpired: true,
    });
  });
});
