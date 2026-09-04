import { useEffect, useState } from "react";

const DEFAULT_MAX_WIDTH = 700;

/**
 * Subscribes to a media query string. `useIsMobile` is the portal's width-based shorthand;
 * this is the general form, needed because the renderer publishes its own desktop breakpoint
 * (`DESKTOP_MEDIA_QUERY`) and landing pages must switch exactly where its CSS does.
 */
export const useMediaQueryString = (query: string): boolean => {
  const [matches, setMatches] = useState<boolean>(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    const update = () => setMatches(mediaQuery.matches);

    // The first paint used the value from render; re-read once mounted in case it changed
    // between render and commit.
    queueMicrotask(update);

    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
};

const useIsMobile = (maxWidth: number = DEFAULT_MAX_WIDTH) =>
  useMediaQueryString(`(max-width: ${maxWidth}px)`);

export default useIsMobile;
