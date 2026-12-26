/**
 * What is being typed into a note, until it is saved or cancelled. Kept for the browser tab, so
 * that a look at another part, another page or a reload does not lose it.
 */
export interface NoteDraft {
  /** The moment of the film the note is about. */
  time: string;
  content: string;
}

const PREFIX = "note-draft:";

const isDraft = (value: unknown): value is NoteDraft =>
  typeof value === "object" &&
  value !== null &&
  "time" in value &&
  typeof value.time === "string" &&
  "content" in value &&
  typeof value.content === "string";

export const readDraft = (name: string): NoteDraft | null => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(PREFIX + name) ?? "null");
    return isDraft(stored) ? stored : null;
  } catch {
    return null;
  }
};

export const writeDraft = (name: string, draft: NoteDraft | null): void => {
  try {
    if (draft) sessionStorage.setItem(PREFIX + name, JSON.stringify(draft));
    else sessionStorage.removeItem(PREFIX + name);
  } catch {
    // Storage is blocked or full. The draft still lives as long as its editor does.
  }
};

export const dropAllDrafts = (): void => {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(PREFIX)) sessionStorage.removeItem(key);
    }
  } catch {
    // Nothing was stored either.
  }
};
