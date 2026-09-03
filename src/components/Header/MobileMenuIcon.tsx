import { clsx } from "clsx";

import { HeaderMenuProps } from "@/interfaces";
import { CrossIcon, HamburgerMenuIcon } from "@/utilities/icons";

import styles from "./MobileMenuIcon.module.css";

const MobileMenuIcon = ({ handleMenuClick, iconRef, isVisible }: HeaderMenuProps) => {
  return (
    <button
      className={clsx(styles.menuIcon, isVisible && styles.isOpen)}
      ref={iconRef}
      onClick={() => {
        handleMenuClick(true);
      }}
    >
      {isVisible ? <CrossIcon /> : <HamburgerMenuIcon />}
    </button>
  );
};

export default MobileMenuIcon;
