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
      isEditing,
      charactersLeft,
      onEdit,
      onDelete,
      editButtonId,
      showCharCounter = false,
    } = props;
    const isCounterMode = showCharCounter || isEditing;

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
      <Button type="button" aria-label="Delete note" onClick={onDelete}>
        Delete
      </Button>
    );

    const EditAction = isMobile ? (
      <button
        type="button"
        id={editButtonId}
        className={styles.iconButton}
        aria-label="Edit note"
        onClick={onEdit}
      >
        <PencilIcon aria-hidden="true" focusable="false" />
      </button>
    ) : (
      <Button type="button" id={editButtonId} aria-label="Edit note" onClick={onEdit}>
        Edit
      </Button>
    );

    return (
      <div className={styles.headerRow}>
        <div className={styles.leftGroup}>
          <span className={styles.styledSpan}>On: {date}</span>
          {time && (
            <button type="button" className={styles.timeSpan} onClick={onTimeClick}>
              At: {time}
            </button>
          )}
        </div>

        <div className={styles.headerButtonsDiv}>
          {isCounterMode ? (
            <>
              <span className={styles.charCounter} style={{ color: counterColor }}>
                {charactersLeft}
              </span>
              {isEditing && DeleteAction}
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
