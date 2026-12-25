import { site } from "@/config/site";

import styles from "./CopyrightInfo.module.css";

const CURRENT_YEAR = new Date().getFullYear();

const CopyrightInfo = () => (
  <p className={styles.note}>
    Site © {CURRENT_YEAR} {site.author}, code under the{" "}
    <a href={`${site.social.repo}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
      MIT License
    </a>
    . Films © their makers.
  </p>
);

export default CopyrightInfo;
