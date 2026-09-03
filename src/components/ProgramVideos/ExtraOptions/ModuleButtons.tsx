import { clsx } from "clsx";
import React from "react";

import { Button } from "@/components/Reused/atoms";
import { handleVideoStatus } from "@/components/Reused/handlers";
import { BlankCheckboxIcon, CheckedCheckboxIcon, PlayCircleIcon } from "@/utilities/icons";
import { orDefault } from "@/utilities/orDefault";
import { pressable } from "@/utilities/pressable";

import { useEditModulesStatus } from "../hooks/useEditModulesStatus";
import { ModuleButtonsProps } from "../interfaces";
import styles from "./ModuleButtons.module.css";

const ModuleButtons = ({
  programVideos,
  selectedModule,
  setUserSelectedContent,
  modulesStatus,
  programId,
  videoToPlay,
  isTrailerPlaying,
}: ModuleButtonsProps) => {
  const { editModulesStatus, isPending } = useEditModulesStatus({
    programId,
  });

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
    <div className={styles.buttonsDiv}>
      {Object.entries(programVideos).map(([module, moduleData]) => (
        <React.Fragment key={module}>
          <div className={"g-flex-row-centered"}>
            <Button
              className={clsx(
                styles.programsButton,
                !isTrailerPlaying && selectedModule === module && styles.selected,
              )}
              onClick={() => {
                setUserSelectedContent((prev) => ({
                  ...prev,
                  module: module,
                  video: orDefault(moduleData.videos[0]?.url, prev.video),
                }));
              }}
              type="button"
            >
              {moduleData.moduleName}
            </Button>

            {modulesStatus && modulesStatus[module] ? (
              <CheckedCheckboxIcon
                size={"1.3em"}
                onClick={() => handleCompletionClick(module)}
                style={{ cursor: isPending ? "not-allowed" : "pointer" }}
                {...pressable(() => handleCompletionClick(module), {
                  label: `Mark ${moduleData.moduleName} incomplete`,
                  pressed: true,
                  focusOnPointer: false,
                })}
              />
            ) : (
              <BlankCheckboxIcon
                size={"1.3em"}
                onClick={() => handleCompletionClick(module)}
                style={{ cursor: isPending ? "not-allowed" : "pointer" }}
                {...pressable(() => handleCompletionClick(module), {
                  label: `Mark ${moduleData.moduleName} complete`,
                  pressed: false,
                  focusOnPointer: false,
                })}
              />
            )}
          </div>
          {(programVideos[selectedModule]?.videos.length ?? 0) > 0 && (
            <div className={styles.videosTitlesContainer}>
              {module === selectedModule &&
                !isTrailerPlaying &&
                moduleData.videos.map((videoInModule) => (
                  <div
                    className={clsx(
                      "g-flex-row-centered",
                      styles.videoOptionRow,
                      videoInModule.url === videoToPlay && !isTrailerPlaying && styles.selected,
                    )}
                    key={videoInModule.url}
                    onClick={() => {
                      setUserSelectedContent((prev) => ({
                        ...prev,
                        video: videoInModule.url,
                      }));
                    }}
                  >
                    <div className={styles.smallIcon}>
                      <PlayCircleIcon />
                    </div>
                    {videoInModule.videoName ? videoInModule.videoName : "Video"}
                  </div>
                ))}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default ModuleButtons;
