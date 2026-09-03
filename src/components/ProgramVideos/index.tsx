import "./programVideos.css";
import { clsx } from "clsx";
import { lazy, useMemo } from "react";
import { Navigate, useParams } from "react-router-dom";

import { useAllPrograms } from "@/hooks/useAllPrograms";
import { cssVars } from "@/utilities/cssVars";

import Loader from "../Reused/Loader";
import styles from "./index.module.css";

const VideoPage = lazy(() => import("./VideoPage"));

/** Every program renders dark until the backend starts sending `theme`. */
const DEFAULT_THEME = "dark";

const ProgramVideos = () => {
  const { allPrograms, isProgramsLoading } = useAllPrograms();
  const { _id } = useParams<{ _id: string }>();

  const { programName, programVideoTrailer, backgroundImage, programTheme, programFound } =
    useMemo(() => {
      const program = allPrograms?.[_id ?? ""];
      if (!program) {
        return {
          programName: null,
          programVideoTrailer: null,
          backgroundImage: null,
          programTheme: DEFAULT_THEME,
          programFound: false,
        };
      }
      return {
        programName: program.name,
        programVideoTrailer: program.videoTrailer,
        backgroundImage: program.squareImgSrc ?? program.bannerImgSrc,
        programTheme: program.theme ?? DEFAULT_THEME,
        programFound: true,
      };
    }, [allPrograms, _id]);

  // `isProgramsLoading` is load-bearing: useAllPrograms defaults `data` to a fallback
  // whose `allPrograms` is `{}`, which is truthy, so `!allPrograms` never fires. Without
  // this, the first render of a cold direct navigation to a watch link finds no program
  // and redirects an entitled member to /404. ProgramWelcome already guards this way.
  if (isProgramsLoading || !allPrograms) {
    return (
      <div className={styles.wrapper}>
        <Loader />
      </div>
    );
  }

  if (!programFound || !_id) {
    return <Navigate to="/404" />;
  }

  return (
    <div
      className={clsx(styles.wrapper, "programVideosContainer")}
      data-theme={programTheme}
      style={cssVars({ "--background-image": `url(${backgroundImage})` })}
    >
      <VideoPage
        programId={_id}
        programName={programName ?? ""}
        programVideoTrailer={programVideoTrailer ?? ""}
      />
    </div>
  );
};

export default ProgramVideos;
