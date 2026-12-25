import { Button } from "@/components/Reused/atoms";
import { handleVideoStatus } from "@/components/Reused/handlers";

import { useEditModulesStatus } from "../hooks/useEditModulesStatus";
import { CompletedButtonProps } from "../interfaces";
import styles from "./CompletedButton.module.css";

const CompletedButton = ({ modulesStatus, programId, module }: CompletedButtonProps) => {
  const { editModulesStatus, isPending } = useEditModulesStatus({ programId });

  return (
    <Button
      className={styles.completedButton}
      // Not `disabled`: that would drop keyboard focus to the page on every save.
      aria-disabled={isPending}
      onClick={() => {
        if (isPending) return;
        handleVideoStatus({ module, modulesStatus, editModulesStatus, programId });
      }}
      type="button"
    >
      {modulesStatus?.[module] ? "Watched (undo)" : "Mark as watched"}
    </Button>
  );
};

export default CompletedButton;
