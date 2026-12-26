import { useEffect, useRef, useState } from "react";

import useMediaQuery from "@/hooks/useMediaQuery";

import Container from "./Container";
import styles from "./index.module.css";
import MobileMenu from "./MobileMenu";

const Header = () => {
  const isMobile = useMediaQuery();
  const [isVisible, setIsVisible] = useState(false);
  const iconRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleMenuClick = (isMenu: boolean) => {
    if (isMenu) {
      setIsVisible((prev) => !prev);
    } else {
      setIsVisible(false);
    }
  };

  useEffect(() => {
    if (isMobile && isVisible) {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (
          menuRef.current &&
          !menuRef.current.contains(target) &&
          iconRef.current &&
          !iconRef.current.contains(target)
        ) {
          setIsVisible(false);
        }
      };
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        setIsVisible(false);
        // The menu, and whatever was focused in it, is about to go.
        iconRef.current?.focus();
      };
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }
    // oxlint-disable-next-line unicorn/no-useless-undefined -- explicit for consistent-return: useEffect distinguishes a cleanup fn from undefined
    return undefined;
  }, [isMobile, isVisible]);

  return (
    <header className={styles.wrapper}>
      <Container
        isMobile={isMobile}
        handleMenuClick={handleMenuClick}
        iconRef={iconRef}
        isVisible={isVisible}
      />
      {isMobile && isVisible && <MobileMenu handleMenuClick={handleMenuClick} menuRef={menuRef} />}
    </header>
  );
};

export default Header;
