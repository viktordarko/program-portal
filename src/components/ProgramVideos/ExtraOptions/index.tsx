import { ExtraOptionsProps, ProgramModule } from "../interfaces";
import CompletedButton from "./CompletedButton";
import styles from "./index.module.css";
import ModuleButtons from "./ModuleButtons";
import Notes from "./Notes";
import OptionsTitles from "./OptionsTitles";
import TextComponent from "./TextComponent";
import Workbook from "./Workbook";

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
  isMobile,
}: ExtraOptionsProps) => {
  // `selectedModule` is a key handed down from VideoPage; it can name a module that is
  // no longer in the map while a program switch is in flight, so neither deref is safe.
  const moduleSelected = programVideos[selectedModule];

  const video = moduleSelected?.videos.find(({ url }) => url === videoToPlay);

  const getValue = (
    field: keyof Pick<ProgramModule, "workBook" | "workBookFr" | "homework" | "summary">,
  ) => video?.[field] ?? moduleSelected?.[field] ?? null;

  const workBook = getValue("workBook");
  const workBookFr = getValue("workBookFr");
  const homework = getValue("homework");
  const summary = getValue("summary");

  const hasWorkbook = Boolean(workBook || workBookFr);
  const isHomeworkValid = Boolean(homework);
  const isSummaryValid = Boolean(summary);

  const renderContent = () => {
    if (optionSelected === "modules" && isMobile) {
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

    if (isTrailerPlaying) return null;

    switch (optionSelected) {
      case "summary":
        return isSummaryValid ? <TextComponent text={summary ?? ""} /> : null;
      case "workbook":
        return hasWorkbook ? <Workbook workBook={workBook} workBookFr={workBookFr} /> : null;
      case "my notes":
        return (
          <Notes
            notes={notes}
            programId={programId}
            selectedModule={selectedModule}
            videoToPlay={videoToPlay}
          />
        );
      case "homework":
        return isHomeworkValid ? <TextComponent text={homework ?? ""} /> : null;
      default:
        return null;
    }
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
          isWorkbookValid={hasWorkbook}
          isHomeworkValid={isHomeworkValid}
          isSummaryValid={isSummaryValid}
          isMobile={isMobile}
          isTrailerPlaying={isTrailerPlaying}
        />
        {content}
      </div>
    </div>
  );
};

export default ExtraOptions;
