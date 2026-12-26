import { type RefObject, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * A link that changes the page without loading one leaves the focus where it was: on the link, or
 * nowhere once the link is gone. This moves it to the content, so the keyboard and a screen reader
 * carry on from the new page. A change of the query alone moves it only when it was lost: somebody
 * searching stays in the search box.
 */
export const useFocusOnNavigation = (content: RefObject<HTMLElement | null>): void => {
  const location = useLocation();
  const previous = useRef(location);

  useEffect(() => {
    if (previous.current === location) return;
    const isNewPage = previous.current.pathname !== location.pathname;
    previous.current = location;
    const isLost = !document.activeElement || document.activeElement === document.body;
    // A link to a part of a page sends the browser there by itself.
    if (location.hash || !(isNewPage || isLost)) return;
    content.current?.focus({ preventScroll: true });
  }, [content, location]);
};
