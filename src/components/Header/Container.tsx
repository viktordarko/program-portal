import { Link } from "react-router-dom";

import Wordmark from "@/components/Reused/atoms/Wordmark";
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
      <Link to="/" className={styles.home}>
        <Wordmark />
      </Link>
      {!isMobile && (
        <nav className={styles.sections} aria-label="Main">
          <Sections />
        </nav>
      )}
      <div className={styles.account}>
        <LogInSection />
      </div>
    </div>
  );
};

export default Container;
