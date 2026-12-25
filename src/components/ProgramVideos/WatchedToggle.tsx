import { BlankCheckboxIcon, CheckedCheckboxIcon } from "@/utilities/icons";

import { handleVideoStatus } from "../Reused/handlers";
import { useEditModulesStatus } from "./hooks/useEditModulesStatus";
import type { ModulesStatus } from "./interfaces";
import styles from "./WatchedToggle.module.css";

interface WatchedToggleProps {
  programId: string;
  module: string;
  moduleName: string;
  modulesStatus: ModulesStatus;
}

/** The tick beside each part of a film: watched or not. */
const WatchedToggle = ({ programId, module, moduleName, modulesStatus }: WatchedToggleProps) => {
  const { editModulesStatus, isPending } = useEditModulesStatus({ programId });
  const isWatched = Boolean(modulesStatus?.[module]);
  const Icon = isWatched ? CheckedCheckboxIcon : BlankCheckboxIcon;

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={isWatched}
      aria-label={`${moduleName}: watched`}
      // Not `disabled`: that would drop keyboard focus to the page on every save.
      aria-disabled={isPending}
      onClick={() => {
        if (isPending) return;
        handleVideoStatus({ module, modulesStatus, editModulesStatus, programId });
      }}
    >
      <Icon size="1.3em" aria-hidden />
    </button>
  );
};

export default WatchedToggle;
