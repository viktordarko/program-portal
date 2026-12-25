import { clsx } from "clsx";

import { PlayCircleIcon, TextDocumentIcon } from "@/utilities/icons";

import { OptionsSelectorProps } from "./interfaces";
import styles from "./OptionsSelector.module.css";

const OPTION_LABELS: Record<string, string> = { summary: "About this", "my notes": "Notes" };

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
    // No `behavior`: the stylesheet decides, and it respects a reduced-motion setting.
    document.querySelector("#extra-options-titles")?.scrollIntoView({ block: "center" });
  };

  const options = programVideo.summary ? ["summary", "my notes"] : ["my notes"];

  return (
    <div className={styles.optionsDiv}>
      {/* Map over videos and for each object inside the array produce an option */}
      {programVideo.videos.map((videoInModule) => (
        <button
          key={videoInModule.url}
          type="button"
          aria-pressed={isVideoSelected(videoInModule.url)}
          className={clsx(styles.option, isVideoSelected(videoInModule.url) && styles.selected)}
          onClick={() => handleVideoClick(videoInModule.url)}
        >
          <PlayCircleIcon aria-hidden />
          {/* A part with one video is named by the line above; repeating it says nothing. */}
          {videoInModule.videoName === programVideo.moduleName
            ? "Play"
            : videoInModule.videoName || "Video"}
        </button>
      ))}
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.option}
          onClick={() => handleOptionClick(option)}
        >
          <TextDocumentIcon aria-hidden />
          {OPTION_LABELS[option] ?? option}
        </button>
      ))}
    </div>
  );
};

export default OptionsSelector;
