import type { ModulesStatus, Note, VideosQueryData } from "../interfaces";

/**
 * Updaters for the `["videos", programId, sub]` cache entry, extracted from the mutation
 * hooks so they can be exercised without an Auth0 provider or a network.
 *
 * React Query hands every updater `T | undefined` — the entry may be absent after gcTime
 * expiry, in a fresh tab, or because `main.tsx` excludes "videos" from persistence. Returning
 * `undefined` leaves the cache untouched (React Query's documented no-op) so the next
 * `useGetVideos` fetch supplies the truth; the previous code spread `undefined` into a new
 * object, writing back an entry with no `sortedVideos` and blanking the module list.
 */
export type VideosUpdater = (oldData: VideosQueryData | undefined) => VideosQueryData | undefined;

const withNotes = (oldData: VideosQueryData, module: string, notes: Note[]): VideosQueryData => ({
  ...oldData,
  notes: { ...oldData.notes, [module]: notes },
});

export const applyNewNote =
  ({ selectedModule, newNote }: { selectedModule: string; newNote: Note }): VideosUpdater =>
  (oldData) =>
    oldData &&
    withNotes(oldData, selectedModule, [...(oldData.notes[selectedModule] ?? []), newNote]);

export const applyNoteEdit =
  ({
    selectedModule,
    noteId,
    updatedContent,
  }: {
    selectedModule: string;
    noteId: number;
    updatedContent: string;
  }): VideosUpdater =>
  (oldData) =>
    oldData &&
    withNotes(
      oldData,
      selectedModule,
      // The rule's suggested in-place mutation is exactly what must not happen here: these
      // are live React Query cache objects, and mutating one defeats the reference check
      // that triggers a re-render.
      // oxlint-disable-next-line oxc/no-map-spread
      (oldData.notes[selectedModule] ?? []).map((note) =>
        note.timestamp === noteId ? { ...note, content: updatedContent } : note,
      ),
    );

export const applyNoteDeletion =
  ({ selectedModule, noteId }: { selectedModule: string; noteId: number }): VideosUpdater =>
  (oldData) =>
    oldData &&
    withNotes(
      oldData,
      selectedModule,
      (oldData.notes[selectedModule] ?? []).filter((note) => note.timestamp !== noteId),
    );

export const applyModulesStatus =
  (modulesStatus: ModulesStatus): VideosUpdater =>
  (oldData) =>
    oldData && { ...oldData, modulesStatus };
