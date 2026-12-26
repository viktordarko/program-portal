import { Link } from "react-router-dom";

import Wordmark from "@/components/Reused/atoms/Wordmark";

import CopyrightInfo from "./CopyrightInfo";
import Disclaimer from "./Disclaimer";
import styles from "./index.module.css";
import SocialMediaSection from "./SocialMediaSection";

const Footer = () => (
  <footer className={styles.container}>
    <Link to="/" className={styles.name}>
      <Wordmark />
    </Link>
    <div className={styles.row}>
      <Link to="/landing">Directors</Link>
      <Link to="/memberships">Passes</Link>
      <Link to="/about">About and credits</Link>
      <Link to="/contact">Contact</Link>
      <SocialMediaSection />
    </div>
    <Disclaimer />
    <CopyrightInfo />
  </footer>
);

export default Footer;
