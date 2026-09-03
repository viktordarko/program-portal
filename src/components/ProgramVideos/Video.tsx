import { useCallback, useContext, useEffect } from "react";

import { TimeStampContext } from "@/context/TimeStampContext";
import useVimeoPlayer from "@/hooks/useVimeoPlayer";

import { handleVideoStatus } from "../Reused/handlers";
import { useEditModulesStatus } from "./hooks/useEditModulesStatus";
import { VideoProps } from "./interfaces";

const playerOptions = {
  // Full volume, applied on ready: an attempt at sound-on autoplay, which the
  // browser grants only once the member has engaged with the site.
  initialVolume: 1,
  playerConfig: {
    background: false,
    muted: false,
    loop: false,
    controls: true,
    byline: true,
    portrait: true,
    title: true,
    speed: true,
  },
};

const Video = ({
  programVideo,
  programId,
  module,
  modulesStatus,
  isTrailerPlaying,
  shouldModuleBeUpdatedOnEnd,
}: VideoProps) => {
  const title = `Video for ${programId} - ${module} Module`;
  const { setTimeStamp, setTimeFunction } = useContext(TimeStampContext);
  const { editModulesStatus, isPending } = useEditModulesStatus({
    programId,
  });

  const onEnded = useCallback(() => {
    if (shouldModuleBeUpdatedOnEnd && !isPending) {
      handleVideoStatus({
        module,
        modulesStatus,
        editModulesStatus,
        programId,
        setTrue: true,
      });
    }
  }, [shouldModuleBeUpdatedOnEnd, isPending, module, modulesStatus, editModulesStatus, programId]);

  const onProgress = useCallback(
    ({ playedSeconds }: { playedSeconds: number }) => {
      if (!isTrailerPlaying) {
        const date = new Date(0);
        date.setSeconds(playedSeconds);
        const timeStamp = date.toISOString().slice(11, 19);
        setTimeStamp(timeStamp);
      }
    },
    [isTrailerPlaying, setTimeStamp],
  );

  const { playerRef, setTimeTo } = useVimeoPlayer({
    videoUrl: programVideo,
    options: playerOptions,
    onProgress: isTrailerPlaying ? undefined : onProgress,
    onEnded: shouldModuleBeUpdatedOnEnd ? onEnded : undefined,
  });

  // Set the player instance in context for other components to use
  useEffect(() => {
    if (setTimeTo && typeof setTimeTo === "function") {
      setTimeFunction(setTimeTo);
    }
  }, [setTimeTo, setTimeFunction]);

  return <div ref={playerRef} style={{ width: "100%", aspectRatio: "16/9 auto" }} title={title} />;
};

export default Video;
