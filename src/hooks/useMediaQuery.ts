import { useEffect, useState } from "react";

const DEFAULT_MAX_WIDTH = 700;

const useIsMobile = (maxWidth: number = DEFAULT_MAX_WIDTH) => {
  const [isMobile, setIsMobile] = useState<boolean>(
    () => window.matchMedia(`(max-width: ${maxWidth}px)`).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${maxWidth}px)`);

    const update = () => setIsMobile(mediaQuery.matches);

    queueMicrotask(update);

    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [maxWidth]);

  return isMobile;
};

export default useIsMobile;
