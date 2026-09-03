import React from "react";

import { MAX_NOTES } from "@/utilities/data";

import { UserNotesProps } from "../interfaces";
import NewNote from "./NewNote";
import styles from "./Notes.module.css";
import UserNotes from "./UserNotes";

const MemoizedUserNotes = React.memo(UserNotes);
const Notes = ({ notes, programId, selectedModule, videoToPlay }: UserNotesProps) => {
  const canAddNote =
    !notes || notes[selectedModule] === undefined || notes[selectedModule]?.length < MAX_NOTES;

  const filteredNotes =
    notes?.[selectedModule]?.filter((note) => !note.videoUrl || note.videoUrl === videoToPlay) ??
    [];

  const hasVisibleNotes = filteredNotes.length > 0;

  return (
    <div className={styles.notesDiv}>
      <h3>New Note</h3>
      <NewNote
        key={selectedModule}
        programId={programId}
        selectedModule={selectedModule}
        canAddNote={canAddNote}
        videoToPlay={videoToPlay}
      />
      {hasVisibleNotes && (
        <>
          <h3>My Notes</h3>
          <MemoizedUserNotes
            selectedModule={selectedModule}
            programId={programId}
            notesToRender={filteredNotes}
          />
        </>
      )}
    </div>
  );
};

export default Notes;
