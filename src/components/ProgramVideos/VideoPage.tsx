import { clsx } from "clsx";
import React, { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";

import { TimeStampProvider } from "@/context/TimeStampProvider";
import useMediaQuery from "@/hooks/useMediaQuery";
import { orDefault } from "@/utilities/orDefault";

import { Button } from "../Reused/atoms";
import Loader from "../Reused/Loader";
import ExtraOptions from "./ExtraOptions";
import { useGetVideos } from "./hooks/useGetVideos";
import { ProgramVideos, UserSelectedContent, VideoPageProps } from "./interfaces";
import ModuleSelector from "./ModuleSelector";
import Video from "./Video";
import styles from "./VideoPage.module.css";

const initialState: UserSelectedContent = {
  module: undefined,
  video: undefined,
  option: undefined,
};

const NO_VIDEOS: ProgramVideos = {};

const MemoizedModuleSelector = React.memo(ModuleSelector);
const VideoPage = ({ programId, programName, programVideoTrailer }: VideoPageProps) => {
  const [userSelectedContent, setUserSelectedContent] = useState<UserSelectedContent>(initialState);
  const isMobile = useMediaQuery();
  const [searchParams] = useSearchParams();
  const combo = searchParams.get("combo") ?? "";

  const { videos, failure, isLoadingVideos, retry } = useGetVideos({ programId, combo });
  const programVideos = videos?.sortedVideos ?? NO_VIDEOS;

  const firstModule = useMemo(() => {
    return Object.keys(programVideos)[0] ?? null;
  }, [programVideos]);

  const defaultVideo = useMemo(() => {
    if (!firstModule) return null;
    return orDefault(
      programVideoTrailer,
      orDefault(programVideos[firstModule]?.videos[0]?.url, null),
    );
  }, [firstModule, programVideoTrailer, programVideos]);

  const selectedModule = orDefault(userSelectedContent.module, firstModule);
  const videoToPlay = orDefault(userSelectedContent.video, defaultVideo);

  // Most films are one video. A list of its single part would only repeat the title.
  const hasParts =
    Boolean(programVideoTrailer) ||
    Object.values(programVideos).flatMap((module) => module.videos).length > 1;
  // Beside the film on a wide screen, and the first of the tabs under it on a narrow one.
  const partsInTabs = hasParts && isMobile;
  const optionSelected = orDefault(userSelectedContent.option, partsInTabs ? "modules" : "summary");

  if (isLoadingVideos) return <Loader />;

  // Nothing to play: the film is still to come, or the link names a chain of passes that does not
  // open it for this member. The film's own page says which, and links the right chain if one of
  // their passes does open it.
  const filmPage = <Navigate to={`/program/${programId}`} replace />;
  if (failure === "wrongChain" || failure === "notAuthorized") return filmPage;

  if (failure) {
    return (
      <div className={styles.failure} role="alert">
        <h1>{programName}</h1>
        <p>The film did not load. Check your connection and try again.</p>
        <Button theme="solid" type="button" onClick={() => void retry()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!videos || !selectedModule || !videoToPlay) return filmPage;

  const { modulesStatus, notes } = videos;

  // Until something is picked. Comparing addresses instead broke when a film also listed its
  // trailer among its parts: choosing it there hid the notes and the watched tick.
  const isTrailerPlaying = Boolean(programVideoTrailer) && !userSelectedContent.video;

  // `?? 0` matters: `undefined < 2` is false, which silently inverted this flag for a
  // module missing from the map and left single-video modules never auto-completing.
  const shouldModuleBeUpdatedOnEnd =
    !isTrailerPlaying && (programVideos[selectedModule]?.videos.length ?? 0) < 2;
  const moduleName = programVideos[selectedModule]?.moduleName;

  return (
    <TimeStampProvider>
      <div className={clsx(styles.container, !hasParts && styles.whole)}>
        <div className={styles.header}>
          <h1>{programName}</h1>
          {hasParts && <p className={styles.part}>{isTrailerPlaying ? "Trailer" : moduleName}</p>}
          <Link className={styles.back} to={`/program/${programId}`}>
            Film page and credits
          </Link>
        </div>
        {hasParts && !isMobile && (
          <MemoizedModuleSelector
            programVideos={programVideos}
            selectedModule={selectedModule}
            modulesStatus={modulesStatus}
            programId={programId}
            videoToPlay={videoToPlay}
            setUserSelectedContent={setUserSelectedContent}
            isTrailerPlaying={isTrailerPlaying}
          />
        )}
        <div className={styles.videoDiv}>
          <Video
            programVideo={videoToPlay}
            title={
              hasParts
                ? `${programName}: ${isTrailerPlaying ? "Trailer" : (moduleName ?? "")}`
                : programName
            }
            programId={programId}
            module={selectedModule}
            modulesStatus={modulesStatus}
            isTrailerPlaying={isTrailerPlaying}
            shouldModuleBeUpdatedOnEnd={shouldModuleBeUpdatedOnEnd}
          />
        </div>
        <ExtraOptions
          programVideos={programVideos}
          programId={programId}
          selectedModule={selectedModule}
          modulesStatus={modulesStatus}
          notes={notes}
          optionSelected={optionSelected}
          videoToPlay={videoToPlay}
          setUserSelectedContent={setUserSelectedContent}
          isTrailerPlaying={isTrailerPlaying}
          partsInTabs={partsInTabs}
        />
      </div>
    </TimeStampProvider>
  );
};

export default VideoPage;
