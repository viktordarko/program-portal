import { clsx } from "clsx";
import React from "react";

import { Button } from "@/components/Reused/atoms";
import { PlayCircleIcon } from "@/utilities/icons";
import { orDefault } from "@/utilities/orDefault";

import { ModuleButtonsProps } from "../interfaces";
import WatchedToggle from "../WatchedToggle";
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
  return (
    <div className={styles.buttonsDiv}>
      {Object.entries(programVideos).map(([module, moduleData]) => (
        <React.Fragment key={module}>
          <div className={"g-flex-row-centered"}>
            <Button
              aria-pressed={!isTrailerPlaying && selectedModule === module}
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

            <WatchedToggle
              programId={programId}
              module={module}
              moduleName={moduleData.moduleName}
              modulesStatus={modulesStatus}
            />
          </div>
          {/* A part with one video is the button above. */}
          {(programVideos[selectedModule]?.videos.length ?? 0) > 1 && (
            <div className={styles.videosTitlesContainer}>
              {module === selectedModule &&
                !isTrailerPlaying &&
                moduleData.videos.map((videoInModule) => (
                  <button
                    type="button"
                    aria-pressed={videoInModule.url === videoToPlay && !isTrailerPlaying}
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
                    <PlayCircleIcon className={styles.smallIcon} aria-hidden />
                    {videoInModule.videoName ? videoInModule.videoName : "Video"}
                  </button>
                ))}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default ModuleButtons;
