import { clsx } from "clsx";

import { PlayCircleIcon, TextDocumentIcon } from "@/utilities/icons";
import { orDefault } from "@/utilities/orDefault";
import { pressable } from "@/utilities/pressable";

import { OptionsSelectorProps } from "./interfaces";
import styles from "./OptionsSelector.module.css";

const OptionsSelector = ({
  videoToPlay,
  setUserSelectedContent,
  programVideos,
  module,
}: OptionsSelectorProps) => {
  const programVideo = programVideos[module];
  // The module key is a prop, so nothing guarantees it is still in `programVideos` —
  // it goes stale whenever the selected program changes before this list re-renders.
  if (!programVideo) return null;

  const isVideoSelected = (videoUrl: string) => videoToPlay === videoUrl;

  const handleVideoClick = (videoUrl: string) => {
    setUserSelectedContent((prev) => ({ ...prev, video: videoUrl, module }));
  };

  const handleOptionClick = (option: string) => {
    let contentToSet = {};
    if (!programVideo.videos.some((video) => video.url === videoToPlay)) {
      contentToSet = {
        video: programVideo.videos[0]?.url,
        module,
      };
    }
    setUserSelectedContent((prev) => ({ ...prev, ...contentToSet, option }));
    document.querySelector("#extra-options-titles")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const options = ["summary", "workbook", "my notes", "homework"];

  const isWorkbookValid = orDefault(
    programVideo.workBook,
    orDefault(programVideo.workBookFr, null),
  );
  const isHomeworkValid = programVideo.homework;
  const isSummaryValid = programVideo.summary;

  return (
    <div className={styles.optionsDiv}>
      {/* Map over videos and for each object inside the array produce an option */}
      {programVideo.videos.map((videoInModule) => (
        <div
          key={videoInModule.url}
          className={clsx(styles.option, isVideoSelected(videoInModule.url) && styles.selected)}
          onClick={() => handleVideoClick(videoInModule.url)}
          {...pressable(() => handleVideoClick(videoInModule.url), {
            pressed: isVideoSelected(videoInModule.url),
          })}
        >
          <PlayCircleIcon />
          {videoInModule.videoName ? videoInModule.videoName : "Video"}
        </div>
      ))}
      {options.map((option) =>
        (!isWorkbookValid && option === "workbook") ||
        (!isHomeworkValid && option === "homework") ||
        (!isSummaryValid && option === "summary") ? null : (
          <div
            key={option}
            className={styles.option}
            onClick={() => handleOptionClick(option)}
            {...pressable(() => handleOptionClick(option))}
          >
            <TextDocumentIcon style={{ marginLeft: "1em" }} />
            {option}
          </div>
        ),
      )}
    </div>
  );
};

export default OptionsSelector;
