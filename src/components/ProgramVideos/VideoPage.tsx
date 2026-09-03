import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { TimeStampProvider } from "@/context/TimeStampProvider";
import useMediaQuery from "@/hooks/useMediaQuery";
import { orDefault } from "@/utilities/orDefault";

import Loader from "../Reused/Loader";
import ExtraOptions from "./ExtraOptions";
import { useGetVideos } from "./hooks/useGetVideos";
import { UserSelectedContent, VideoPageProps } from "./interfaces";
import ModuleSelector from "./ModuleSelector";
import NoVideos from "./NoVideos";
import Video from "./Video";
import styles from "./VideoPage.module.css";

const initialState: UserSelectedContent = {
  module: undefined,
  video: undefined,
  option: undefined,
};

const MemoizedModuleSelector = React.memo(ModuleSelector);
const VideoPage = ({ programId, programName, programVideoTrailer }: VideoPageProps) => {
  const [userSelectedContent, setUserSelectedContent] = useState<UserSelectedContent>(initialState);
  const isMobile = useMediaQuery();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const param = searchParams.get("combo") ?? "";

  const {
    programVideos = {},
    modulesStatus,
    notes,
    isLoadingVideos,
  } = useGetVideos({
    programId,
    combo: param,
    navigate,
  });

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
  const optionSelected = orDefault(userSelectedContent.option, "modules");

  if (isLoadingVideos || modulesStatus === undefined || notes === undefined) {
    return <Loader />;
  }

  if (!selectedModule || !videoToPlay) {
    return <NoVideos />;
  }

  const isTrailerPlaying = videoToPlay === programVideoTrailer;

  // `?? 0` matters: `undefined < 2` is false, which silently inverted this flag for a
  // module missing from the map and left single-video modules never auto-completing.
  const shouldModuleBeUpdatedOnEnd =
    !isTrailerPlaying && (programVideos[selectedModule]?.videos.length ?? 0) < 2;
  const moduleName = programVideos[selectedModule]?.moduleName;

  return (
    <TimeStampProvider>
      <div className={styles.container}>
        <h2 className={styles.header}>
          {isTrailerPlaying ? `Welcome to ${programName}` : `${programName} - ${moduleName}`}
        </h2>
        {!isMobile && (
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
          isMobile={isMobile}
        />
      </div>
    </TimeStampProvider>
  );
};

export default VideoPage;
