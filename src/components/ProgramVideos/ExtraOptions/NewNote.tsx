import { clsx } from "clsx";
import { useContext, useRef, useState } from "react";
import { toast } from "react-toastify";

import { TimeStampContext } from "@/context/TimeStampContext";
import { ALLOWED_CHARACTERS, MAX_NOTES } from "@/utilities/data";
import { DocumentAddIcon } from "@/utilities/icons";
import { pressable } from "@/utilities/pressable";

import { useAddNewNote } from "../hooks/useAddNewNote";
import { NewNoteProps } from "../interfaces";
import styles from "./NewNote.module.css";
import NoteEditorBody from "./NoteEditorBody";
import NoteHeader from "./NoteHeader";

const NewNote = ({ programId, selectedModule, canAddNote, videoToPlay }: NewNoteProps) => {
  const { timeStamp } = useContext(TimeStampContext);
  const [creating, setCreating] = useState(false);
  const [timeForNote, setTimeForNote] = useState("");
  const [charactersLeft, setCharactersLeft] = useState(ALLOWED_CHARACTERS);
  const newNoteRef = useRef<HTMLTextAreaElement>(null);

  const resetStates = () => {
    setCreating(false);
    setCharactersLeft(ALLOWED_CHARACTERS);
    setTimeForNote("");
  };

  const { addNote, isPending } = useAddNewNote({
    resetStates,
    programId,
  });

  const clickCreateNote = () => {
    if (!creating) {
      setCreating(true);
      setTimeForNote(timeStamp);
    }
  };

  const saveNote = () => {
    if (!newNoteRef.current || !programId || !selectedModule) {
      toast.error("Something went wrong. Please refresh the page");
      return;
    }

    if (newNoteRef.current.value.length < 5) {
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
      videoTimeStamp: timeForNote,
      content: newNoteRef.current.value,
      videoUrl: videoToPlay,
    });
  };

  return (
    <div
      className={clsx(styles.createNewNote, creating && styles.creating)}
      onClick={clickCreateNote}
      {...pressable(clickCreateNote, { label: "Create a new note" })}
    >
      {creating ? (
        <>
          <NoteHeader time={timeForNote} charactersLeft={charactersLeft} showCharCounter />
          <NoteEditorBody
            name="newNote"
            inputRef={newNoteRef}
            autoFocus
            placeholder="Write your note here."
            onChange={(e) => {
              setCharactersLeft(ALLOWED_CHARACTERS - e.target.value.length);
            }}
            showActions
            onSave={saveNote}
            onCancel={resetStates}
            isPending={isPending}
          />
        </>
      ) : (
        <>
          {`Create a new note at  ${timeStamp}`}
          <DocumentAddIcon style={{ color: "var(--theme-text)" }} />
        </>
      )}
    </div>
  );
};

export default NewNote;
