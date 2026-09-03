import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const timeout = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 300);
    return () => clearTimeout(timeout);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- deps are the trigger, not inputs
  }, [pathname, search]);
  return null;
};

export default ScrollToTop;
