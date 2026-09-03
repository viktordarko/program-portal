import { useLocation } from "react-router-dom";

import { asset } from "@/config/cloudinary";
import { site } from "@/config/site";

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
          <img src={asset(site.assets.logo, "logo")} alt={`${site.name} logo`} />
          <SocialMediaSection theme="light" />
        </>
      )}
      <CopyrightInfo />
      <Disclaimer />
    </footer>
  );
};

export default Footer;
