import { useState } from "react";

import { ArrowDownIcon } from "@/utilities/icons";

import { handleGDriveDownload } from "../handlers/handleGDriveDownload";
import styles from "./DownloadArrowButton.module.css";

const DownloadArrowButton = ({ downloadUrl }: { downloadUrl: string }) => {
  const [isCooldown, setIsCooldown] = useState(false);

  return (
    <button
      onClick={() => handleGDriveDownload(downloadUrl, isCooldown, setIsCooldown)}
      disabled={isCooldown}
      className={styles.button}
    >
      <ArrowDownIcon className={styles.icon} />
    </button>
  );
};

export default DownloadArrowButton;
