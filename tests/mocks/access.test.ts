import { describe, expect, it, vi } from "vitest";

import { filmAccess } from "@/components/Reused/handlers";
import { processUserProgramsForAvailability } from "@/components/Reused/handlers/programProcessing";
import { decideVideoAccess } from "@/mocks/access";
import { CATALOG } from "@/mocks/seed";
import { GUEST_IDENTITY } from "@/mocks/subject";
import { newUserRecord, toLoggedInUser } from "@/mocks/users";

vi.mock("@/mocks/seed", () => import("../fixtures/catalog"));

const user = toLoggedInUser(GUEST_IDENTITY, newUserRecord(GUEST_IDENTITY));
const { sortedParentPrograms, sortedAllValidProgramInfo } = processUserProgramsForAvailability(
  user,
  CATALOG,
);

describe("the seed dataset through the client engine", () => {
  it.each([
    ["program-a", { availability: "Now Playing", isExpired: false }],
    ["program-lifetime", { availability: "Now Playing", isExpired: false }],
    ["program-dated", { availability: "Available", isExpired: false }],
    ["program-past", { availability: "Available", isExpired: true }],
    ["program-default", { isExpired: false }],
    ["program-default-unresolved", { isExpired: true }],
    ["program-pending-active", { availability: "Available", isExpired: false }],
    ["program-pending-locked", { availability: "Unavailable", isExpired: true }],
    ["program-soon", { availability: "Coming Soon" }],
    ["program-legacy", { isExpired: true }],
    ["program-late", { availability: "Unavailable", isExpired: true }],
    ["program-archive-1", { isExpired: false }],
    ["program-bonus", { availability: "Available", isExpired: false }],
    ["program-no-modules", { isExpired: false }],
  ])("resolves %s as %o", (programId, expected) => {
    expect(sortedAllValidProgramInfo[programId]).toMatchObject(expected);
  });

  it("keeps the lifetime grant on program-bonus over the lapsed Season Pass path", () => {
    expect(sortedAllValidProgramInfo["program-bonus"]?.isIncludedOnCombo).toBeUndefined();
  });

  it("drops the retired bundle's own card but keeps its content", () => {
    expect(sortedParentPrograms["bundle-retired"]).toBeUndefined();
    expect(sortedAllValidProgramInfo["program-archive-1"]).toBeDefined();
  });
});

describe("decideVideoAccess agrees with the grid", () => {
  const cards = Object.values(sortedAllValidProgramInfo);

  it("has playable and locked cards to compare", () => {
    expect(cards.some((card) => !card.isExpired)).toBe(true);
    expect(cards.some((card) => card.isExpired)).toBe(true);
  });

  it("answers 200 or 204 to every watch link the film pages offer", () => {
    const checked: string[] = [];
    for (const card of cards) {
      const access = filmAccess(card);
      // A collection opens on the grid and never has a watch page.
      if (access.state !== "open" || card.programs) continue;

      const url = new URL(access.watchLink, "http://grid.test");
      const programId = url.pathname.split("/").at(-1) ?? "";
      const combo = url.searchParams.get("combo") ?? "";
      const decision = decideVideoAccess({ user, catalog: CATALOG, programId, combo });

      expect([200, 204], `${programId} via "${combo}": ${decision.message}`).toContain(
        decision.status,
      );
      checked.push(programId);
    }
    expect(checked).toEqual(
      expect.arrayContaining(["program-a", "program-lifetime", "program-dated"]),
    );
  });

  it("denies the expired and locked cards the grid disables", () => {
    for (const programId of ["program-past", "program-pending-locked", "program-late"]) {
      const card = sortedAllValidProgramInfo[programId];
      const combo = card?.isIncludedOnCombo?.join(",") ?? "";
      expect(decideVideoAccess({ user, catalog: CATALOG, programId, combo }).status).toBe(402);
    }
  });

  it("refuses a chain the catalog does not contain", () => {
    expect(
      decideVideoAccess({ user, catalog: CATALOG, programId: "program-a", combo: "tier-3" }).status,
    ).toBe(403);
    expect(
      decideVideoAccess({
        user,
        catalog: CATALOG,
        programId: "program-a",
        combo: "bundle-b,tier-3",
      }).status,
    ).toBe(403);
  });
});
