import { clsx } from "clsx";
import { useState } from "react";

import { ChevronDownIcon, ChevronUpIcon } from "@/utilities/icons";

import { ModuleButtonsProps } from "./interfaces";
import styles from "./ModuleSelector.module.css";
import OptionsSelector from "./OptionsSelector";
import WatchedToggle from "./WatchedToggle";

const ModuleSelector = ({
  programVideos,
  selectedModule,
  modulesStatus,
  programId,
  videoToPlay,
  setUserSelectedContent,
  isTrailerPlaying,
}: ModuleButtonsProps) => {
  // Opens on the part that is playing: a list that starts fully closed hides what it is for.
  const [expandedModules, setExpandedModules] = useState<string[]>([selectedModule]);

  const toggleExpanded = (module: string) => {
    setExpandedModules((prev) =>
      prev.includes(module) ? prev.filter((_id) => _id !== module) : [...prev, module],
    );
  };

  return (
    <ul className={styles.allModulesDiv} aria-label="Parts of this film">
      {Object.entries(programVideos).map(([module, moduleData]) => {
        const isExpanded = expandedModules.includes(module);
        const Chevron = isExpanded ? ChevronUpIcon : ChevronDownIcon;

        return (
          <li key={module}>
            <div
              className={clsx(
                styles.moduleDiv,
                selectedModule === module && !isTrailerPlaying && styles.selected,
              )}
            >
              <WatchedToggle
                programId={programId}
                module={module}
                moduleName={moduleData.moduleName}
                modulesStatus={modulesStatus}
              />
              <button
                type="button"
                className={styles.expand}
                aria-expanded={isExpanded}
                onClick={() => toggleExpanded(module)}
              >
                {moduleData.moduleName}
                <Chevron className={styles.chevrons} aria-hidden />
              </button>
            </div>
            {isExpanded && (
              <OptionsSelector
                videoToPlay={videoToPlay}
                setUserSelectedContent={setUserSelectedContent}
                programVideos={programVideos}
                module={module}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default ModuleSelector;
