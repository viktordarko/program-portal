import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { handleExpiryText } from "@/components/UserProfile/handlers/handleExpiryText";
import type { ExpiryTextProps } from "@/components/UserProfile/interfaces";
import type { YYYYMMDD } from "@/interfaces";
import { formatDay } from "@/utilities/formatDay";

// The one line a member reads to learn how long they keep something. It has to agree with the
// access engine that decides whether the watch page opens, so every branch is pinned here.
const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;
const FUTURE = day(365);
const PARENT = day(90);
const CUSTOM = day(30);

const text = (over: Partial<ExpiryTextProps> = {}): string =>
  handleExpiryText({ isExpired: false, programType: "Program", expiryDate: FUTURE, ...over });

describe("handleExpiryText: lifetime access", () => {
  it.each(["Program", "Bundle", "Membership"] as const)(
    "tells the owner of a %s",
    (programType) => {
      expect(text({ programType, expiryDate: "Lifetime Access" })).toBe("Yours to keep");
    },
  );

  it("still reads as lifetime when the caller claims it expired", () => {
    // establishCeiling() warns about exactly this state instead of trusting the flag; the label
    // agrees with it, so an inconsistent record never shows an end that is not coming.
    expect(text({ expiryDate: "Lifetime Access", isExpired: true })).toBe("Yours to keep");
  });

  it("resolves an inherited lifetime through the parent", () => {
    expect(
      text({ expiryDate: "same", parentExpiryDate: "Lifetime Access", parentType: "Membership" }),
    ).toBe("Yours to keep");
  });
});

describe("handleExpiryText: inherited expiry", () => {
  it.each([
    ["Membership", "As long as your pass"],
    ["Bundle", "As long as the collection it belongs to"],
    [undefined, "As long as what it belongs to"],
  ] as const)("points at a parent of type %s", (parentType, expected) => {
    expect(text({ expiryDate: "same", parentExpiryDate: PARENT, parentType })).toBe(expected);
  });

  it("says so when there is no date to inherit", () => {
    expect(text({ expiryDate: "same" })).toBe("No end date set");
    expect(text({ expiryDate: "default", isExpired: true })).toBe("Ended");
  });
});

describe("handleExpiryText: pending activation", () => {
  it("prefers the date a Pending grant was activated with", () => {
    const expected = `Open until ${formatDay(CUSTOM)}`;
    expect(text({ expiryDate: "same", customExpiryDate: CUSTOM })).toBe(expected);
    expect(text({ expiryDate: FUTURE, customExpiryDate: CUSTOM })).toBe(expected);
  });

  it("routes a custom 'same' back to the parent", () => {
    expect(
      text({
        expiryDate: "same",
        customExpiryDate: "same",
        parentExpiryDate: PARENT,
        parentType: "Membership",
      }),
    ).toBe("As long as your pass");
  });

  it("routes a custom 'default' back to the program's own date", () => {
    expect(
      text({ expiryDate: FUTURE, customExpiryDate: "default", parentExpiryDate: PARENT }),
    ).toBe(`Open until ${formatDay(FUTURE)}`);
  });
});

describe("handleExpiryText: dated grants", () => {
  it("says until when, or since when, in words", () => {
    expect(text({ expiryDate: "2099-01-05" })).toBe("Open until 5 January 2099");
    expect(text({ expiryDate: "2020-12-31", isExpired: true })).toBe("Ended on 31 December 2020");
  });
});

describe("formatDay", () => {
  it("has nothing to say about what is not a date", () => {
    expect(formatDay(null)).toBeNull();
    expect(formatDay("Lifetime Access")).toBeNull();
  });
});
