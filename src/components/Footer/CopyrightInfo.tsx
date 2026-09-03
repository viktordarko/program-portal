import { Link } from "react-router-dom";

import { site } from "@/config/site";

import styles from "./CopyrightInfo.module.css";

const CopyrightInfo = () => {
  return (
    <div className={styles.container}>
      <span>
        {" "}
        © {new Date().getFullYear()} {site.author}
      </span>
      <span style={{ marginLeft: "0" }}>|</span>
      <Link to="/about" className={styles.styledLink}>
        <span>About this demo</span>
      </Link>
      <span>|</span>
      <a
        href={`${site.social.repo}/blob/main/LICENSE`}
        target="_blank"
        rel="noreferrer"
        className={styles.styledLink}
      >
        <span>MIT License</span>
      </a>
    </div>
  );
};

export default CopyrightInfo;
