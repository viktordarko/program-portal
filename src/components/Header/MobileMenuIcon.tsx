import { HeaderMenuProps } from "@/interfaces";
import { CrossIcon, HamburgerMenuIcon } from "@/utilities/icons";

import styles from "./MobileMenuIcon.module.css";

const MobileMenuIcon = ({ handleMenuClick, iconRef, isVisible }: HeaderMenuProps) => {
  return (
    <button
      type="button"
      className={styles.menuIcon}
      ref={iconRef}
      aria-label={isVisible ? "Close menu" : "Open menu"}
      aria-expanded={isVisible}
      aria-controls="mobile-menu"
      onClick={() => {
        handleMenuClick(true);
      }}
    >
      {isVisible ? <CrossIcon /> : <HamburgerMenuIcon />}
    </button>
  );
};

export default MobileMenuIcon;
