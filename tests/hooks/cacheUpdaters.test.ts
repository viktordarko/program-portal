import { describe, expect, it } from "vitest";

import {
  applyModulesStatus,
  applyNewNote,
  applyNoteDeletion,
  applyNoteEdit,
} from "@/components/ProgramVideos/hooks/cacheUpdaters";
import type { Note, VideosQueryData } from "@/components/ProgramVideos/interfaces";

const note = (timestamp: number, content: string): Note => ({
  date: "2026-01-01",
  time: "00:00",
  timestamp,
  content,
  videoUrl: "https://vimeo.com/1",
});

const cache = (): VideosQueryData => ({
  sortedVideos: {
    module1: {
      moduleName: "Module 1",
      summary: "s",
      homework: "h",
      workBook: "w",
      workBookFr: "wf",
      videos: [{ url: "https://vimeo.com/1", videoName: "One" }],
    },
  },
  modulesStatus: { module1: true },
  notes: { module1: [note(10, "first"), note(20, "second")] },
});

const updaters = [
  ["applyNewNote", applyNewNote({ selectedModule: "module1", newNote: note(30, "new") })],
  [
    "applyNoteEdit",
    applyNoteEdit({ selectedModule: "module1", noteId: 10, updatedContent: "edited" }),
  ],
  ["applyNoteDeletion", applyNoteDeletion({ selectedModule: "module1", noteId: 10 })],
  ["applyModulesStatus", applyModulesStatus({ module1: false })],
] as const;

describe("videos cache updaters", () => {
  describe.each(updaters)("%s", (_name, updater) => {
    it("leaves an evicted cache alone instead of fabricating a partial entry", () => {
      // React Query hands updaters `T | undefined`. The entry can be absent: gcTime
      // expiry, a fresh tab, or main.tsx's dehydrate filter, which excludes "videos"
      // from persistence outright. Spreading `undefined` used to yield an object with
      // no `sortedVideos`, blanking the module list until a refetch.
      // oxlint-disable-next-line unicorn/no-useless-undefined -- the explicit `undefined` IS the case under test
      expect(updater(undefined)).toBeUndefined();
    });

    it("preserves sortedVideos", () => {
      const result = updater(cache());
      expect(result?.sortedVideos, "dropping sortedVideos empties the video page").toEqual(
        cache().sortedVideos,
      );
    });

    it("does not mutate the cached object it was handed", () => {
      const oldData = cache();
      updater(oldData);
      expect(oldData).toEqual(cache());
    });
  });

  describe.each(updaters.slice(0, 3))("%s on a module with no notes yet", (_name, updater) => {
    it("does not throw", () => {
      const oldData = cache();
      oldData.notes = {};
      expect(() => updater(oldData)).not.toThrow();
    });
  });

  it("applyNewNote appends to the module's notes", () => {
    const result = applyNewNote({ selectedModule: "module1", newNote: note(30, "new") })(cache());
    expect(result?.notes.module1?.map((n) => n.content)).toEqual(["first", "second", "new"]);
  });

  it("applyNewNote seeds the array for a module that has none", () => {
    const oldData = cache();
    oldData.notes = {};
    const result = applyNewNote({ selectedModule: "module2", newNote: note(30, "new") })(oldData);
    expect(result?.notes.module2?.map((n) => n.content)).toEqual(["new"]);
  });

  it("applyNoteEdit replaces the content of the matching note only", () => {
    const result = applyNoteEdit({
      selectedModule: "module1",
      noteId: 10,
      updatedContent: "edited",
    })(cache());
    expect(result?.notes.module1?.map((n) => n.content)).toEqual(["edited", "second"]);
  });

  it("applyNoteDeletion removes only the matching note", () => {
    const result = applyNoteDeletion({ selectedModule: "module1", noteId: 10 })(cache());
    expect(result?.notes.module1?.map((n) => n.timestamp)).toEqual([20]);
  });

  it("applyModulesStatus replaces the status map and leaves notes untouched", () => {
    const result = applyModulesStatus({ module1: false })(cache());
    expect(result?.modulesStatus).toEqual({ module1: false });
    expect(result?.notes).toEqual(cache().notes);
  });

  it("note updaters leave other modules' notes untouched", () => {
    const oldData = cache();
    oldData.notes.module2 = [note(99, "other")];
    const result = applyNoteDeletion({ selectedModule: "module1", noteId: 10 })(oldData);
    expect(result?.notes.module2).toEqual([note(99, "other")]);
  });
});
