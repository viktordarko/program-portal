import { HashLink } from "react-router-hash-link";

import { HeaderMenuProps } from "@/interfaces";

import styles from "./Container.module.css";
import LogInSection from "./LogInSection";
import MobileMenuIcon from "./MobileMenuIcon";
import Sections from "./Sections";

const Container = ({ handleMenuClick, iconRef, isVisible, isMobile }: HeaderMenuProps) => {
  return (
    <div className={styles.container}>
      {isMobile && (
        <MobileMenuIcon handleMenuClick={handleMenuClick} iconRef={iconRef} isVisible={isVisible} />
      )}
      <HashLink smooth to="/#top">
        <img
          src="https://res.cloudinary.com/demo/image/upload/t_smallLogo/f_webp/portal/logo-square-white"
          alt="Program Portal logo"
        />
      </HashLink>
      {!isMobile && <Sections />}
      <LogInSection />
    </div>
  );
};

export default Container;
