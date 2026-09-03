import { useContext, useRef, useState } from "react";
import { toast } from "react-toastify";

import AlertComponent from "@/components/Reused/AlertComponent";
import { TimeStampContext } from "@/context/TimeStampContext";
import { ALLOWED_CHARACTERS } from "@/utilities/data";

import { useDeleteNote } from "../hooks/useDeleteNote";
import { useEditNote } from "../hooks/useEditNote";
import { Note, VisibleUserNotesProps } from "../interfaces";
import NoteEditorBody from "./NoteEditorBody";
import NoteHeader from "./NoteHeader";
import styles from "./UserNotes.module.css";

const UserNotes = ({ notesToRender, selectedModule, programId }: VisibleUserNotesProps) => {
  const { setTimeTo } = useContext(TimeStampContext);

  const editedNoteRef = useRef<HTMLTextAreaElement>(null);
  const [editingNoteId, setEditingNoteId] = useState<number | undefined>();
  const [charactersLeft, setCharactersLeft] = useState(ALLOWED_CHARACTERS);
  const [uneditedNote, setUneditedNote] = useState<string | undefined>();
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [openAlert, setOpenAlert] = useState(false);
  const handleClickOpen = (note: Note) => {
    setNoteToDelete(note);
    setOpenAlert(true);
  };

  const handleEditNote = (note: Note) => {
    setEditingNoteId(note.timestamp);
    setCharactersLeft(ALLOWED_CHARACTERS - note.content.length);
    setUneditedNote(note.content);
  };

  const clickNoteTime = (time: string) => {
    const [h = 0, m = 0, s = 0] = time.split(":").map(Number);
    setTimeTo?.(h * 3600 + m * 60 + s);
  };

  const handleCancelEdit = () => {
    setEditingNoteId(undefined);
    setCharactersLeft(ALLOWED_CHARACTERS);
    setUneditedNote(undefined);
  };
  const { editNote, editIsPending } = useEditNote({
    handleCancelEdit,
    programId,
  });
  const { deleteNote, deleteIsPending } = useDeleteNote({
    programId,
  });
  const isPending = editIsPending || deleteIsPending;

  const saveNoteEdit = (note: Note) => {
    if (!editedNoteRef.current || !programId || !selectedModule) {
      toast.error("Something went wrong. Please refresh the page");
      return;
    }
    if (editedNoteRef.current.value === note.content) {
      handleCancelEdit();
      return;
    }
    if (editedNoteRef.current.value.length < 5) {
      toast.error("Please include at least 5 characters on your note");
      return;
    }

    editNote({
      selectedModule,
      noteId: note.timestamp,
      content: editedNoteRef.current.value,
    });
  };

  const handleDeleteNote = () => {
    if (!programId || !selectedModule || !noteToDelete) {
      toast.error("Something went wrong. Please refresh the page and try again");
      return;
    }
    deleteNote({
      selectedModule,
      noteId: noteToDelete.timestamp,
    });
  };

  return (
    <>
      <AlertComponent
        openAlert={openAlert}
        setOpenAlert={setOpenAlert}
        onConfirm={handleDeleteNote}
        title={"Delete note?"}
        content={"This action is irreversible. Are you sure you want to delete this note?"}
        confirmation={"DELETE"}
      />
      {notesToRender.map((note) => {
        const isEditingCurrentNote = note.timestamp === editingNoteId;

        return (
          <div key={note.timestamp} className={styles.existingNote}>
            <NoteHeader
              date={note.date}
              time={note.time}
              onTimeClick={() => clickNoteTime(note.time)}
              editingNoteId={editingNoteId}
              noteTimestamp={note.timestamp}
              charactersLeft={charactersLeft}
              onEdit={() => handleEditNote(note)}
              onDelete={() => handleClickOpen(note)}
            />
            <NoteEditorBody
              name={note.timestamp.toString()}
              inputRef={isEditingCurrentNote ? editedNoteRef : null}
              value={isEditingCurrentNote ? (uneditedNote ?? note.content) : note.content}
              readOnly={!isEditingCurrentNote}
              onChange={(e) => {
                setCharactersLeft(ALLOWED_CHARACTERS - e.target.value.length);
                if (isEditingCurrentNote) {
                  setUneditedNote(e.target.value);
                }
              }}
              showActions={isEditingCurrentNote}
              onSave={() => saveNoteEdit(note)}
              onCancel={handleCancelEdit}
              isPending={isPending}
            />
          </div>
        );
      })}
    </>
  );
};

export default UserNotes;
