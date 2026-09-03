import { Button } from "@/components/Reused/atoms";
import useMediaQuery from "@/hooks/useMediaQuery";
import { PencilIcon, TrashIcon } from "@/utilities/icons";

import { NoteHeaderProps } from "../interfaces";
import styles from "./NoteShared.module.css";

const NoteHeader = (props: NoteHeaderProps) => {
  const isMobile = useMediaQuery(700);
  const counterColor = props.charactersLeft < 50 ? "orangered" : "lightgreen";

  if ("date" in props) {
    const {
      date,
      time,
      onTimeClick,
      editingNoteId,
      noteTimestamp,
      charactersLeft,
      onEdit,
      onDelete,
      showCharCounter = false,
    } = props;
    const isEditingExistingNote = Boolean(
      editingNoteId && noteTimestamp && editingNoteId === noteTimestamp,
    );
    const isCounterMode = showCharCounter || isEditingExistingNote;

    const DeleteAction = isMobile ? (
      <button
        type="button"
        className={styles.iconButton}
        aria-label="Delete note"
        onClick={onDelete}
      >
        <TrashIcon aria-hidden="true" focusable="false" />
      </button>
    ) : (
      <Button aria-label="Delete note" style={{ color: "black" }} onClick={onDelete}>
        DELETE
      </Button>
    );

    const EditAction = isMobile ? (
      <button type="button" className={styles.iconButton} aria-label="Edit note" onClick={onEdit}>
        <PencilIcon aria-hidden="true" focusable="false" />
      </button>
    ) : (
      <Button aria-label="Edit note" style={{ color: "black" }} onClick={onEdit}>
        EDIT
      </Button>
    );

    return (
      <div className={styles.headerRow}>
        <div className={styles.leftGroup}>
          <span className={styles.styledSpan}>On: {date}</span>
          <span
            className={styles.timeSpan}
            onClick={onTimeClick}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onTimeClick();
              }
            }}
          >
            {time && `At: ${time}`}
          </span>
        </div>

        <div className={styles.headerButtonsDiv}>
          {isCounterMode ? (
            <>
              <span className={styles.charCounter} style={{ color: counterColor }}>
                {charactersLeft}
              </span>
              {isEditingExistingNote && DeleteAction}
            </>
          ) : (
            <>
              {EditAction}
              {DeleteAction}
            </>
          )}
        </div>
      </div>
    );
  }

  const { time, charactersLeft, showCharCounter = false } = props;

  return (
    <div className={styles.headerRow}>
      <div className={styles.leftGroup}>
        <span className={styles.styledSpan}>At: {time}</span>
      </div>

      <div className={styles.headerButtonsDiv}>
        {showCharCounter && (
          <span className={styles.charCounter} style={{ color: counterColor }}>
            {charactersLeft}
          </span>
        )}
      </div>
    </div>
  );
};

export default NoteHeader;
