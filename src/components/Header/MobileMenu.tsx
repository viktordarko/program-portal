import { HeaderMenuProps } from "@/interfaces";

import styles from "./MobileMenu.module.css";
import Sections from "./Sections";

const MobileMenu = ({ handleMenuClick, menuRef }: HeaderMenuProps) => (
  <nav
    id="mobile-menu"
    aria-label="Main"
    className={styles.menu}
    onClick={() => handleMenuClick(false)}
    ref={menuRef}
  >
    <Sections mobile />
  </nav>
);

export default MobileMenu;
