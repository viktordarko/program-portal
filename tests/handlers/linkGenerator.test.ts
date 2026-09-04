import { describe, expect, it } from "vitest";

import { handleLinkGeneratorVideoPage } from "@/components/Reused/handlers";
import type { Program, ProgramsOfCombo } from "@/interfaces";

// Every card on the grid gets its href from here, and the watch page reads the `combo`
// chain back out to decide access. A wrong link is a 403 that useGetVideos answers by
// navigating to the same route again, so the shapes below are load-bearing.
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

  it("plays a card that is explicitly unlocked", () => {
    // Every other case here omits `locked` entirely, which covers the undefined arm.
    expect(link({}, false)).toBe("/program/program-a?page=welcome");
  });

  it("drills into a combo instead of playing it", () => {
    // A combo card filters the grid down to its contents; it has no watch page of its own.
    expect(link({ _id: "bundle-a", programs: contains("program-a") })).toBe("?combo=bundle-a");
  });

  it("carries the whole ownership chain for nested content", () => {
    expect(link({ isIncludedOnCombo: ["tier-3", "bundle-a", "bundle-b"] })).toBe(
      "/program/program-a?combo=tier-3,bundle-a,bundle-b&page=welcome",
    );
  });

  it("links a directly owned program without a combo", () => {
    expect(link()).toBe("/program/program-a?page=welcome");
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
    expect(link({ programs: [] })).toBe("/program/program-a?page=welcome");
  });

  it("emits an empty combo param for an empty chain", () => {
    // Unreachable today: the only entry point seeds parentCombos with the owned combo's id
    // and only ever grows it. Pinned because this branch tests the array for truthiness
    // while the one above it tests `.length`, so an empty chain would ship `?combo=` — a
    // structural mismatch the watch page answers with a 403 and a re-navigation.
    expect(link({ isIncludedOnCombo: [] })).toBe("/program/program-a?combo=&page=welcome");
  });

  it("locks out a combo as well as a program", () => {
    expect(link({ programs: contains("program-a") }, true)).toBe("");
  });
});
