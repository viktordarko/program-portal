import { useQuery } from "@tanstack/react-query";

import { type LandingSlug, loadLandingPage } from "../pages";
import type { LandingPageData } from "../types";

/** Page documents ship with the app, so once loaded they never go stale. */
export const useLandingContent = (slug: LandingSlug | null) =>
  useQuery<LandingPageData | null>({
    queryKey: ["landingContent", slug],
    queryFn: () => (slug ? loadLandingPage(slug) : null),
    enabled: slug !== null,
    staleTime: Infinity,
  });
