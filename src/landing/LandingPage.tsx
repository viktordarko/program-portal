import {
  type AppActionHandler,
  DESKTOP_MEDIA_QUERY,
  FullModePage,
} from "@viktordarko/fullmode-renderer";
import { useCallback, useMemo } from "react";
import { useParams } from "react-router-dom";

import Loader from "@/components/Reused/Loader";
import { useMediaQueryString } from "@/hooks/useMediaQuery";
import { useWatchFilm } from "@/hooks/useWatchFilm";

import { useLandingContent } from "./hooks/useLandingContent";
import LandingNotFound from "./LandingNotFound";
import { isLandingSlug } from "./pages";
import ProgramMeta from "./ProgramMeta";
import styles from "./styles/LandingPage.module.css";

const LandingPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const known = isLandingSlug(slug) ? slug : null;
  const { data, isLoading } = useLandingContent(known);

  const watch = useWatchFilm();
  const isDesktop = useMediaQueryString(DESKTOP_MEDIA_QUERY);
  const prefersStillness = useMediaQueryString("(prefers-reduced-motion: reduce)");

  // The renderer redraws when the document changes identity, so keep each version of it stable.
  const document = useMemo(
    () =>
      data && prefersStillness && data.quietStructure
        ? { ...data, structure: data.quietStructure }
        : data,
    [data, prefersStillness],
  );

  // The one thing a page asks of the app: play this film.
  const onAppAction = useCallback<AppActionHandler>(
    (name, value) => {
      if (name === "watch" && value) watch(value);
    },
    [watch],
  );

  if (!known) return <LandingNotFound />;

  if (isLoading || !document) {
    return (
      <div className={styles.wrapper}>
        <Loader />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <ProgramMeta
        programName={document.programName}
        description={document.description}
        programImage={document.bannerImg}
      />
      <FullModePage
        // Every page starts from its own first paint: the renderer otherwise keeps the last page up
        // while the next one loads, under the new page's title.
        key={document._id}
        data={document}
        // Never `undefined`: the renderer reads that as "viewport not known yet" and draws nothing.
        isDesktopCompatible={isDesktop && document.desktopCompatible}
        onAppAction={onAppAction}
      />
    </div>
  );
};

export default LandingPage;
