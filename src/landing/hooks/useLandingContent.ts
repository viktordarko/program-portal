import { useQuery } from "@tanstack/react-query";

import { type LandingSlug, loadLandingContent } from "../content";
import type { LandingPageData } from "../types";

/** Page documents are static files, so once loaded they never go stale within a session. */
export const useLandingContent = (slug: LandingSlug) =>
  useQuery<LandingPageData>({
    queryKey: ["landingContent", slug],
    queryFn: () => loadLandingContent(slug),
    staleTime: Infinity,
  });
