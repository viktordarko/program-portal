import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { handleExpiryText } from "@/components/UserProfile/handlers/handleExpiryText";
import type { ExpiryTextProps } from "@/components/UserProfile/interfaces";
import type { YYYYMMDD } from "@/interfaces";

// The one string a member reads to learn how long they keep something. It has to agree
// with the access engine that decides whether the watch page opens, so every branch is
// pinned here rather than left to the two component tests that happen to render it.
const day = (offset: number) => dayjs().add(offset, "day").format("YYYY-MM-DD") as YYYYMMDD;
const FUTURE = day(365);
const PARENT = day(90);
const CUSTOM = day(30);

const text = (over: Partial<ExpiryTextProps> = {}): string =>
  handleExpiryText({ isExpired: false, programType: "Program", expiryDate: FUTURE, ...over });

describe("handleExpiryText: lifetime access", () => {
  it.each([
    ["Program", "Lifetime Access"],
    ["Bundle", "Lifetime Access"],
    ["Membership", "Valid Membership"],
  ] as const)("renders %s as %s", (programType, expected) => {
    expect(text({ programType, expiryDate: "Lifetime Access" })).toBe(expected);
  });

  it("still reads as lifetime when the caller claims it expired", () => {
    // establishCeiling() warns about exactly this state instead of trusting the flag;
    // the label agrees with it, so an inconsistent record never shows a member an
    // expiry date they do not have.
    expect(text({ expiryDate: "Lifetime Access", isExpired: true })).toBe("Lifetime Access");
  });

  it("resolves an inherited lifetime through the parent", () => {
    expect(
      text({ expiryDate: "same", parentExpiryDate: "Lifetime Access", parentType: "Membership" }),
    ).toBe("Lifetime Access");
  });
});

describe("handleExpiryText: inherited expiry", () => {
  it.each(["Membership", "Bundle"] as const)("points a child at its %s", (parentType) => {
    expect(text({ expiryDate: "same", parentExpiryDate: PARENT, parentType })).toBe(
      `Same as ${parentType}`,
    );
  });

  it("keeps pointing at the parent after the pair expires", () => {
    // The card colour comes from isExpired, not from this string: a lapsed child under a
    // lapsed bundle still says where its date comes from.
    expect(
      text({ expiryDate: "same", parentExpiryDate: PARENT, parentType: "Bundle", isExpired: true }),
    ).toBe("Same as Bundle");
  });

  it("names whatever parent type it was handed", () => {
    // buildProgramDetails only sets parentType for combos, so this is unreachable today.
    // Pinned because a Program that ever nests another Program would surface it.
    expect(text({ expiryDate: "same", parentExpiryDate: PARENT })).toBe("Same as undefined");
  });

  it("falls back to the literal when there is no parent date to inherit", () => {
    expect(text({ expiryDate: "same" })).toBe("Expires: same");
  });
});

describe("handleExpiryText: pending activation", () => {
  it("shows the custom date a Pending grant was activated with", () => {
    expect(text({ expiryDate: "same", customExpiryDate: CUSTOM })).toBe(`Expires: ${CUSTOM}`);
  });

  it("prefers the custom date over the resolved one", () => {
    expect(text({ expiryDate: FUTURE, customExpiryDate: CUSTOM })).toBe(`Expires: ${CUSTOM}`);
  });

  it("routes a custom 'same' back to the parent", () => {
    expect(
      text({
        expiryDate: "same",
        customExpiryDate: "same",
        parentExpiryDate: PARENT,
        parentType: "Membership",
      }),
    ).toBe("Same as Membership");
  });

  it("routes a custom 'default' back to the program's own date", () => {
    expect(
      text({ expiryDate: FUTURE, customExpiryDate: "default", parentExpiryDate: PARENT }),
    ).toBe(`Expires: ${FUTURE}`);
  });
});

describe("handleExpiryText: dated grants", () => {
  it.each([
    ["Program", `Expires: ${FUTURE}`],
    ["Bundle", `Valid Bundle - Expires: ${FUTURE}`],
    ["Membership", `Valid Membership - Expires: ${FUTURE}`],
  ] as const)("labels an active %s", (programType, expected) => {
    expect(text({ programType })).toBe(expected);
  });

  it.each([
    ["Program", `Expired: ${FUTURE}`],
    ["Bundle", `Expired Bundle - ${FUTURE}`],
    ["Membership", `Expired Membership - ${FUTURE}`],
  ] as const)("labels a lapsed %s", (programType, expected) => {
    expect(text({ programType, isExpired: true })).toBe(expected);
  });
});
