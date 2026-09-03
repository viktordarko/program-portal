import { clsx } from "clsx";
import React, { useState } from "react";

import {
  BlankCheckboxIcon,
  CheckedCheckboxIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@/utilities/icons";
import { pressable } from "@/utilities/pressable";

import { handleVideoStatus } from "../Reused/handlers";
import { useEditModulesStatus } from "./hooks/useEditModulesStatus";
import { ModuleButtonsProps } from "./interfaces";
import styles from "./ModuleSelector.module.css";
import OptionsSelector from "./OptionsSelector";

const ModuleSelector = ({
  programVideos,
  selectedModule,
  modulesStatus,
  programId,
  videoToPlay,
  setUserSelectedContent,
  isTrailerPlaying,
}: ModuleButtonsProps) => {
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const { editModulesStatus, isPending } = useEditModulesStatus({
    programId,
  });

  const toggleExpanded = (module: string) => {
    setExpandedModules((prev) =>
      prev.includes(module) ? prev.filter((_id) => _id !== module) : [...prev, module],
    );
  };

  const handleExpand = (event: React.MouseEvent<HTMLDivElement>, module: string) => {
    const target = event.target;
    const isCheckboxClick =
      target instanceof Element && target.closest(`.${styles.checkbox}`) !== null;
    if (!isCheckboxClick) {
      toggleExpanded(module);
    }
  };

  const handleCompletionClick = (module: string) => {
    if (!isPending) {
      handleVideoStatus({
        module,
        modulesStatus,
        editModulesStatus,
        programId,
      });
    }
  };

  return (
    <div className={styles.allModulesDiv}>
      {Object.entries(programVideos).map(([module, moduleData]) => (
        <React.Fragment key={module}>
          <div
            className={clsx(
              styles.moduleDiv,
              selectedModule === module && !isTrailerPlaying && styles.selected,
            )}
            onClick={(event: React.MouseEvent<HTMLDivElement>) => {
              handleExpand(event, module);
            }}
            {...pressable(() => toggleExpanded(module), {
              label: `${moduleData.moduleName}, show videos`,
              pressed: expandedModules.includes(module),
            })}
          >
            {/* Checkbox */}
            {modulesStatus && modulesStatus[module] ? (
              <CheckedCheckboxIcon
                className={clsx(styles.checkbox, isPending && styles.pending)}
                onClick={() => handleCompletionClick(module)}
                {...pressable(() => handleCompletionClick(module), {
                  label: `Mark ${moduleData.moduleName} incomplete`,
                  pressed: true,
                  focusOnPointer: false,
                })}
              />
            ) : (
              <BlankCheckboxIcon
                className={clsx(styles.checkbox, isPending && styles.pending)}
                onClick={() => handleCompletionClick(module)}
                {...pressable(() => handleCompletionClick(module), {
                  label: `Mark ${moduleData.moduleName} complete`,
                  pressed: false,
                  focusOnPointer: false,
                })}
              />
            )}

            {/* Module name */}
            <div style={{ fontWeight: "bold" }}>{moduleData.moduleName}</div>

            {/* Expand button */}
            {expandedModules.includes(module) ? (
              <ChevronUpIcon className={styles.chevrons} />
            ) : (
              <ChevronDownIcon className={styles.chevrons} />
            )}
          </div>
          {expandedModules.includes(module) && (
            <OptionsSelector
              videoToPlay={videoToPlay}
              setUserSelectedContent={setUserSelectedContent}
              programVideos={programVideos}
              module={module}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default ModuleSelector;
