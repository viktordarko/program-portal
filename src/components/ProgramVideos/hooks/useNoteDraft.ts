import { useState } from "react";

import { useAuth } from "@/context/useAuth";

import { type NoteDraft, readDraft, writeDraft } from "../noteDrafts";

/**
 * The text of one note while somebody is writing it, or `null` when nobody is. `name` tells the
 * notes of a member apart; mount the caller with a `key` when it can change.
 */
export const useNoteDraft = (name: string) => {
  const { auth0User } = useAuth();
  const owned = `${auth0User?.sub ?? ""}:${name}`;
  const [draft, setDraft] = useState(() => readDraft(owned));

  const changeDraft = (next: NoteDraft | null) => {
    setDraft(next);
    // An editor that was opened and left empty is not worth coming back to.
    writeDraft(owned, next?.content ? next : null);
  };

  return { draft, changeDraft };
};
