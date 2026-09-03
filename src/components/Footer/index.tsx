import { useLocation } from "react-router-dom";

import CopyrightInfo from "./CopyrightInfo";
import Disclaimer from "./Disclaimer";
import styles from "./index.module.css";
import SocialMediaSection from "./SocialMediaSection";

const Footer = () => {
  const { pathname } = useLocation();

  return (
    <footer className={styles.container}>
      {pathname !== "/" && (
        <>
          <img
            src="https://res.cloudinary.com/demo/image/upload/t_logo/f_auto/portal/logo-white"
            alt="Program Portal logo"
          />
          <SocialMediaSection theme="light" />
        </>
      )}
      <CopyrightInfo />
      <Disclaimer />
    </footer>
  );
};

export default Footer;
