import { describe, expect, it } from "vitest";

import { handleLinkGeneratorVideoPage } from "@/components/Reused/handlers";
import type { Program, ProgramsOfCombo } from "@/interfaces";

// Every card on the grid gets its href from here: a film leads to its own page, which asks the
// engine for the chain of passes that opens it, and a collection opens on the grid itself.
const program = (over: Partial<Program> = {}): Program =>
  ({
    _id: "program-a",
    name: "Launch Playbook",
    availability: "Available",
    hideFromPrograms: false,
    ...over,
  }) as Program;

const contains = (...ids: string[]): ProgramsOfCombo[] =>
  ids.map((programId) => ({ programId, expiryDate: "same", availability: "Available" }));

const link = (over: Partial<Program> = {}, locked?: boolean) =>
  handleLinkGeneratorVideoPage({ program: program(over), locked });

describe("handleLinkGeneratorVideoPage", () => {
  it("returns an empty href for a Coming Soon program", () => {
    expect(link({ availability: "Coming Soon" })).toBe("");
  });

  it("returns an empty href for a locked card", () => {
    expect(link({}, true)).toBe("");
  });

  it("opens a card that is explicitly unlocked", () => {
    // Every other case here omits `locked` entirely, which covers the undefined arm.
    expect(link({}, false)).toBe("/program/program-a");
  });

  it("drills into a combo", () => {
    // A combo card filters the grid down to its contents; it has no page of its own.
    expect(link({ _id: "bundle-a", programs: contains("program-a") })).toBe("?combo=bundle-a");
  });

  it("gives a film one address, however it is reached", () => {
    // A chain in the address would go stale the day a pass changes.
    expect(link()).toBe("/program/program-a");
    expect(link({ isIncludedOnCombo: ["tier-3", "bundle-a", "bundle-b"] })).toBe(
      "/program/program-a",
    );
  });

  it("prefers drilling in when a combo is itself nested in another", () => {
    expect(
      link({
        _id: "bundle-b",
        programs: contains("program-a"),
        isIncludedOnCombo: ["tier-3", "bundle-a"],
      }),
    ).toBe("?combo=bundle-b");
  });

  it("falls through to the direct link when a combo holds nothing", () => {
    expect(link({ programs: [] })).toBe("/program/program-a");
  });

  it("locks out a combo as well as a program", () => {
    expect(link({ programs: contains("program-a") }, true)).toBe("");
  });
});
