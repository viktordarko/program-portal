import { describe, expect, it } from "vitest";

import { accessTerms, LIFETIME } from "@/components/Reused/handlers";
import type { LoggedInUser, ProgramsOfUser } from "@/interfaces";
import { CATALOG, SEED_CUSTOM_EXPIRY, SEED_DATES, SEED_GRANTS } from "@/mocks/seed";

const member = (programs: Record<string, ProgramsOfUser>) =>
  ({ programs, customExpiryDates: SEED_CUSTOM_EXPIRY }) as LoggedInUser;

describe("accessTerms", () => {
  const guest = accessTerms(member(SEED_GRANTS), CATALOG);

  it("gives a loan its own last day, down to the films in it", () => {
    expect(guest["sardinia"]).toBe(SEED_DATES.sardiniaLeaves);
    expect(guest["mezzo-morra"]).toBe(SEED_DATES.sardiniaLeaves);
    expect(guest["elephants-dream"]).toBe(SEED_DATES.seasonCloses);
  });

  it("goes by the grant that lasts longest", () => {
    // Both are in the season that closes. One is owned for life, the other kept through its director.
    expect(guest["big-buck-bunny"]).toBe(LIFETIME);
    expect(guest["sintel"]).toBe(LIFETIME);
    // Left behind by a ticket that has ended.
    expect(guest["hero"]).toBe(LIFETIME);
  });

  it("says nothing about what lasts as long as the pass, or is over", () => {
    expect(guest["coffee-run"]).toBeUndefined();
    expect(guest["festival-pass"]).toBeUndefined();
    expect(guest["glass-half"]).toBeUndefined();
  });

  it("dates everything for a member who holds a ticket and no pass", () => {
    const expiryDate = SEED_DATES.sardiniaLeaves;
    const ticket = { programId: "caminandes", expiryDate, isBundle: true };
    expect(accessTerms(member({ caminandes: ticket }), CATALOG)).toEqual({
      caminandes: expiryDate,
      "llama-drama": expiryDate,
      "gran-dillama": expiryDate,
      llamigos: expiryDate,
    });
  });
});
