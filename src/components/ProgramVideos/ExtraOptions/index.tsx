import { Activity } from "react";

import { ExtraOptionsProps } from "../interfaces";
import CompletedButton from "./CompletedButton";
import styles from "./index.module.css";
import ModuleButtons from "./ModuleButtons";
import Notes from "./Notes";
import OptionsTitles from "./OptionsTitles";
import TextComponent from "./TextComponent";

const ExtraOptions = ({
  programVideos,
  programId,
  selectedModule,
  modulesStatus,
  videoToPlay,
  optionSelected,
  setUserSelectedContent,
  isTrailerPlaying,
  notes,
  partsInTabs,
}: ExtraOptionsProps) => {
  // `selectedModule` is a key handed down from VideoPage; it can name a module that is
  // no longer in the map while a program switch is in flight, so neither deref is safe.
  const moduleSelected = programVideos[selectedModule];

  const video = moduleSelected?.videos.find(({ url }) => url === videoToPlay);

  const summary = video?.summary ?? moduleSelected?.summary;

  const renderContent = () => {
    if (optionSelected === "modules" && partsInTabs) {
      return (
        <ModuleButtons
          programVideos={programVideos}
          selectedModule={selectedModule}
          setUserSelectedContent={setUserSelectedContent}
          modulesStatus={modulesStatus}
          programId={programId}
          videoToPlay={videoToPlay}
          isTrailerPlaying={isTrailerPlaying}
        />
      );
    }

    if (isTrailerPlaying || optionSelected !== "summary" || !summary) return null;
    return <TextComponent text={summary} />;
  };

  const content = renderContent();
  return (
    <div className={styles.optionsDiv}>
      {!isTrailerPlaying && (
        <CompletedButton
          modulesStatus={modulesStatus}
          programId={programId}
          module={selectedModule}
        />
      )}
      <div className={styles.wrapper}>
        <OptionsTitles
          optionSelected={optionSelected}
          setUserSelectedContent={setUserSelectedContent}
          isSummaryValid={Boolean(summary)}
          partsInTabs={partsInTabs}
          isTrailerPlaying={isTrailerPlaying}
        />
        {content}
        {/* Hidden rather than removed, so a note half written survives a look at another tab. */}
        {!isTrailerPlaying && (
          <Activity mode={optionSelected === "my notes" ? "visible" : "hidden"}>
            <Notes
              notes={notes}
              programId={programId}
              selectedModule={selectedModule}
              videoToPlay={videoToPlay}
            />
          </Activity>
        )}
      </div>
    </div>
  );
};

export default ExtraOptions;
