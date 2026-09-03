import { Button } from "@/components/Reused/atoms";
import { handleVideoStatus } from "@/components/Reused/handlers";

import { useEditModulesStatus } from "../hooks/useEditModulesStatus";
import { CompletedButtonProps } from "../interfaces";
import styles from "./CompletedButton.module.css";

const CompletedButton = ({ modulesStatus, programId, module }: CompletedButtonProps) => {
  const { editModulesStatus, isPending } = useEditModulesStatus({
    programId,
  });

  let currentModuleStatus;

  if (modulesStatus) {
    currentModuleStatus = modulesStatus[module];
  }

  let completedButtonText;

  if (currentModuleStatus === true) {
    completedButtonText = "Module Completed!";
  } else if (!currentModuleStatus) {
    completedButtonText = "Mark Module as Completed";
  }
  return (
    <Button
      className={styles.completedButton}
      onClick={() => {
        handleVideoStatus({
          module,
          modulesStatus,
          editModulesStatus,
          programId,
          setTrue: true,
        });
      }}
      disabled={completedButtonText === "Module Completed!" || isPending}
      type="button"
    >
      {completedButtonText}
    </Button>
  );
};

export default CompletedButton;
