import { useRef } from "react";

import { MAX_NOTES } from "@/utilities/data";

import { UserNotesProps } from "../interfaces";
import ExistingNote from "./ExistingNote";
import NewNote from "./NewNote";
import styles from "./Notes.module.css";

const Notes = ({ notes, programId, selectedModule, videoToPlay }: UserNotesProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canAddNote =
    !notes || notes[selectedModule] === undefined || notes[selectedModule]?.length < MAX_NOTES;

  const filteredNotes =
    notes?.[selectedModule]?.filter((note) => !note.videoUrl || note.videoUrl === videoToPlay) ??
    [];

  const hasVisibleNotes = filteredNotes.length > 0;

  return (
    <div
      ref={containerRef}
      className={styles.notesDiv}
      role="group"
      aria-label="Notes"
      tabIndex={-1}
    >
      <NewNote
        key={selectedModule}
        programId={programId}
        selectedModule={selectedModule}
        canAddNote={canAddNote}
        videoToPlay={videoToPlay}
      />
      {hasVisibleNotes && (
        <>
          <h3>Your notes</h3>
          {filteredNotes.map((note) => (
            <ExistingNote
              key={`${selectedModule}-${note.timestamp}`}
              selectedModule={selectedModule}
              programId={programId}
              note={note}
              onDeleted={() => containerRef.current?.focus()}
            />
          ))}
        </>
      )}
    </div>
  );
};

export default Notes;
