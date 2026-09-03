import { HashLink } from "react-router-hash-link";

import { asset } from "@/config/cloudinary";
import { site } from "@/config/site";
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
        <img src={asset(site.assets.logoSquare, "smallLogo")} alt={`${site.name} logo`} />
      </HashLink>
      {!isMobile && <Sections />}
      <LogInSection />
    </div>
  );
};

export default Container;
