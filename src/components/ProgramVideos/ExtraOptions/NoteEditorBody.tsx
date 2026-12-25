import StyledTextArea from "@/components/Reused/atoms/StyledTextArea";
import { ALLOWED_CHARACTERS } from "@/utilities/data";

import { NoteEditorBodyProps } from "../interfaces";
import sharedStyles from "./NoteShared.module.css";

const NoteEditorBody = ({
  name,
  label,
  inputRef,
  value,
  readOnly = false,
  autoFocus = false,
  placeholder,
  onChange,
  showActions = false,
  onSave,
  onCancel,
  isPending = false,
}: NoteEditorBodyProps) => {
  return (
    <>
      <StyledTextArea
        name={name}
        aria-label={label}
        ref={inputRef}
        value={value}
        readOnly={readOnly}
        minRows={2}
        maxLength={ALLOWED_CHARACTERS}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={onChange}
      />

      {showActions && (
        <div className={sharedStyles.actionButtonsDiv}>
          <button
            type="button"
            className={sharedStyles.newButton}
            onClick={onSave}
            disabled={isPending}
            aria-label="Save note"
          >
            Save
          </button>
          <button
            type="button"
            className={sharedStyles.newButton}
            onClick={onCancel}
            disabled={isPending}
            aria-label="Cancel editing"
          >
            Cancel
          </button>
        </div>
      )}
    </>
  );
};

export default NoteEditorBody;
