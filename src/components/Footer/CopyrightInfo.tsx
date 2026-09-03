import { Link } from "react-router-dom";

import styles from "./CopyrightInfo.module.css";

const CopyrightInfo = () => {
  return (
    <div className={styles.container}>
      <span> © 2025 Program Portal - All Rights Reserved</span>
      <span style={{ marginLeft: "0" }}>|</span>
      <Link to="/privacypolicy" className={styles.styledLink}>
        <span>Privacy Policy</span>
      </Link>
      <span>|</span>
      <Link to="/terms" className={styles.styledLink}>
        <span>Terms and Conditions</span>
      </Link>
    </div>
  );
};

export default CopyrightInfo;
