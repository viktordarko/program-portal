import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import { TimeStampContext } from "@/context/TimeStampContext";
import { ALLOWED_CHARACTERS, MAX_NOTES } from "@/utilities/data";
import { DocumentAddIcon } from "@/utilities/icons";

import { useAddNewNote } from "../hooks/useAddNewNote";
import { useNoteDraft } from "../hooks/useNoteDraft";
import { NewNoteProps } from "../interfaces";
import styles from "./NewNote.module.css";
import NoteEditorBody from "./NoteEditorBody";
import NoteHeader from "./NoteHeader";

const NewNote = ({ programId, selectedModule, canAddNote, videoToPlay }: NewNoteProps) => {
  const { timeStamp } = useContext(TimeStampContext);
  const { draft, changeDraft } = useNoteDraft(`${programId}:${selectedModule}:new`);
  // A draft that was waiting here opens the editor without pulling the focus into it.
  const [wasOpenedHere, setWasOpenedHere] = useState(false);
  const startRef = useRef<HTMLButtonElement>(null);
  const isCreating = draft !== null;
  const wasCreating = useRef(isCreating);

  // The editor takes the focus with it when it closes. Hand it back to the button that opened it.
  useEffect(() => {
    if (wasCreating.current && !isCreating) startRef.current?.focus();
    wasCreating.current = isCreating;
  }, [isCreating]);

  const closeEditor = () => changeDraft(null);

  const { addNote, isPending } = useAddNewNote({
    resetStates: closeEditor,
    programId,
  });

  // The editor must not sit inside anything that listens for keys: this used to be one
  // `role="button"` around both states, and it swallowed every space typed into the note.
  if (!draft) {
    return (
      <button
        type="button"
        ref={startRef}
        className={styles.startNote}
        onClick={() => {
          setWasOpenedHere(true);
          changeDraft({ time: timeStamp, content: "" });
        }}
      >
        {`Write a note at ${timeStamp}`}
        <DocumentAddIcon aria-hidden />
      </button>
    );
  }

  const saveNote = () => {
    if (!programId || !selectedModule) {
      toast.error("Something went wrong. Please refresh the page");
      return;
    }

    if (draft.content.length < 5) {
      toast.error("Please include at least 5 characters on your note");
      return;
    }

    if (!canAddNote) {
      toast.error(
        `You can only add ${MAX_NOTES} notes per module. Please delete one of your notes to add a new one`,
      );
      return;
    }

    addNote({
      selectedModule,
      videoTimeStamp: draft.time,
      content: draft.content,
      videoUrl: videoToPlay,
    });
  };

  return (
    <div className={styles.editor}>
      <NoteHeader
        time={draft.time}
        charactersLeft={ALLOWED_CHARACTERS - draft.content.length}
        showCharCounter
      />
      <NoteEditorBody
        name="newNote"
        label="New note"
        value={draft.content}
        autoFocus={wasOpenedHere}
        placeholder="Write your note here."
        onChange={(event) => changeDraft({ ...draft, content: event.target.value })}
        showActions
        onSave={saveNote}
        onCancel={closeEditor}
        isPending={isPending}
      />
    </div>
  );
};

export default NewNote;
