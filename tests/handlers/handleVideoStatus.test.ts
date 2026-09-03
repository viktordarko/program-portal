import { describe, expect, it, vi } from "vitest";

import type { ModulesStatus } from "@/components/ProgramVideos/interfaces";
import { handleVideoStatus } from "@/components/Reused/handlers/handleVideoStatus";

const run = (
  overrides: Partial<Parameters<typeof handleVideoStatus>[0]> = {},
): { editModulesStatus: ReturnType<typeof vi.fn>; result?: ModulesStatus } => {
  const editModulesStatus = vi.fn();
  handleVideoStatus({
    module: "module1",
    modulesStatus: {},
    editModulesStatus,
    programId: "prog-1",
    ...overrides,
  });
  return { editModulesStatus, result: editModulesStatus.mock.calls[0]?.[0] as ModulesStatus };
};

describe("handleVideoStatus", () => {
  it("marks an untracked module complete", () => {
    const { result } = run({ modulesStatus: {} });
    expect(result).toEqual({ module1: true });
  });

  it("toggles a completed module back to incomplete", () => {
    const { result } = run({ modulesStatus: { module1: true } });
    expect(result).toEqual({ module1: false });
  });

  it("toggles an incomplete module to complete", () => {
    const { result } = run({ modulesStatus: { module1: false } });
    expect(result).toEqual({ module1: true });
  });

  it("preserves the status of other modules", () => {
    const { result } = run({ modulesStatus: { module1: false, module2: true } });
    expect(result).toEqual({ module1: true, module2: true });
  });

  it("does not mutate the modulesStatus it was given", () => {
    const modulesStatus: ModulesStatus = { module1: true };
    run({ modulesStatus });
    expect(modulesStatus, "the caller's object must be left alone").toEqual({ module1: true });
  });

  describe("setTrue (autocomplete on video end, not a user toggle)", () => {
    it("sets an incomplete module to complete", () => {
      const { result } = run({ modulesStatus: { module1: false }, setTrue: true });
      expect(result).toEqual({ module1: true });
    });

    it("is a no-op when the module is already complete, so rewatching cannot un-complete it", () => {
      const { editModulesStatus } = run({ modulesStatus: { module1: true }, setTrue: true });
      expect(editModulesStatus).not.toHaveBeenCalled();
    });
  });

  describe("guard clause", () => {
    it("bails when the module is missing", () => {
      const { editModulesStatus } = run({ module: "" });
      expect(editModulesStatus).not.toHaveBeenCalled();
    });

    // Regression guard: the operator here was `!module && programId`, so a missing
    // programId sailed past and a PATCH was issued against an undefined program.
    it("bails when the programId is missing", () => {
      const { editModulesStatus } = run({ programId: "" });
      expect(
        editModulesStatus,
        "no status write should be attempted without a program to write it to",
      ).not.toHaveBeenCalled();
    });
  });
});
