import { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import AlertComponent from "@/components/Reused/AlertComponent";
import { TimeStampContext } from "@/context/TimeStampContext";
import { ALLOWED_CHARACTERS } from "@/utilities/data";

import { useDeleteNote } from "../hooks/useDeleteNote";
import { useEditNote } from "../hooks/useEditNote";
import { useNoteDraft } from "../hooks/useNoteDraft";
import { ExistingNoteProps } from "../interfaces";
import styles from "./ExistingNote.module.css";
import NoteEditorBody from "./NoteEditorBody";
import NoteHeader from "./NoteHeader";

/** One saved note. Each keeps its own edit, so starting on a second never drops the first. */
const ExistingNote = ({ note, selectedModule, programId, onDeleted }: ExistingNoteProps) => {
  const { setTimeTo } = useContext(TimeStampContext);
  const { draft, changeDraft } = useNoteDraft(`${programId}:${selectedModule}:${note.timestamp}`);
  const [isAskingToDelete, setIsAskingToDelete] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const isEditing = draft !== null;
  const wasEditing = useRef(isEditing);
  const editButtonId = `edit-note-${note.timestamp}`;

  // Into the note when an edit starts, and back to its button when it ends.
  useEffect(() => {
    // This also runs when the tab comes back into view, with nothing started or ended.
    if (wasEditing.current === isEditing) return;
    wasEditing.current = isEditing;
    if (isEditing) {
      const field = fieldRef.current;
      field?.focus();
      // At the end of what is there, where somebody adding to a note expects to be.
      field?.setSelectionRange(field.value.length, field.value.length);
    } else {
      document.querySelector<HTMLElement>(`#${editButtonId}`)?.focus();
    }
  }, [isEditing, editButtonId]);

  const stopEditing = () => changeDraft(null);

  const { editNote, editIsPending } = useEditNote({ handleCancelEdit: stopEditing, programId });
  const { deleteNote, deleteIsPending } = useDeleteNote({
    programId,
    onDeleted: () => {
      stopEditing();
      onDeleted();
    },
  });

  const saveEdit = () => {
    if (!draft || draft.content === note.content) {
      stopEditing();
      return;
    }
    if (draft.content.length < 5) {
      toast.error("Please include at least 5 characters on your note");
      return;
    }
    editNote({ selectedModule, noteId: note.timestamp, content: draft.content });
  };

  const goToTime = () => {
    const [h = 0, m = 0, s = 0] = note.time.split(":").map(Number);
    setTimeTo?.(h * 3600 + m * 60 + s);
  };

  const content = draft?.content ?? note.content;

  return (
    <div className={styles.existingNote}>
      <AlertComponent
        openAlert={isAskingToDelete}
        setOpenAlert={setIsAskingToDelete}
        onConfirm={() => deleteNote({ selectedModule, noteId: note.timestamp })}
        title="Delete this note?"
        content="It cannot be brought back."
        confirmation="Delete note"
      />
      <NoteHeader
        date={note.date}
        time={note.time}
        onTimeClick={goToTime}
        isEditing={isEditing}
        charactersLeft={ALLOWED_CHARACTERS - content.length}
        onEdit={() => changeDraft({ time: note.time, content: note.content })}
        onDelete={() => setIsAskingToDelete(true)}
        editButtonId={editButtonId}
      />
      <NoteEditorBody
        name={note.timestamp.toString()}
        label={note.time ? `Note at ${note.time}` : `Note from ${note.date}`}
        inputRef={fieldRef}
        value={content}
        readOnly={!isEditing}
        onChange={(event) => changeDraft({ time: note.time, content: event.target.value })}
        showActions={isEditing}
        onSave={saveEdit}
        onCancel={stopEditing}
        isPending={editIsPending || deleteIsPending}
      />
    </div>
  );
};

export default ExistingNote;
