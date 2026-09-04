import { DESKTOP_MEDIA_QUERY, FullModePage } from "@viktordarko/fullmode-renderer";
import { useParams } from "react-router-dom";

import Loader from "@/components/Reused/Loader";
import { useMediaQueryString } from "@/hooks/useMediaQuery";

import { isLandingSlug } from "./content";
import { useLandingContent } from "./hooks/useLandingContent";
import LandingNotFound from "./LandingNotFound";
import ProgramMeta from "./ProgramMeta";
import styles from "./styles/LandingPage.module.css";

const LandingPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const isKnown = isLandingSlug(slug);
  const { data, isLoading } = useLandingContent(isKnown ? slug : "program-a");

  // `useMediaQueryString` and `useLandingContent` must run on every render, so the unknown-slug
  // branch comes after the hooks rather than before them.
  const isDesktop = useMediaQueryString(DESKTOP_MEDIA_QUERY);

  if (!isKnown) return <LandingNotFound />;

  if (isLoading || !data) {
    return (
      <div className={styles.wrapper}>
        <Loader />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <ProgramMeta programName={data.programName} programImage={data.bannerImg} />
      <FullModePage
        data={data}
        // Both halves matter: the query decides where the CSS switches, and the flag is what the
        // document opts in with. It must never arrive as `undefined` — the renderer treats that
        // as "viewport not resolved yet" and draws nothing — which is why the content loader
        // defaults it rather than passing documents straight through.
        isDesktopCompatible={isDesktop && data.desktopCompatible}
      />
    </div>
  );
};

export default LandingPage;
