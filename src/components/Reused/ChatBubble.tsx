import { site } from "@/config/site";
import { GitHubIcon } from "@/utilities/icons";

import styles from "./ChatBubble.module.css";

/** Floating link to the author's GitHub — where the old Messenger bubble used to sit. */
const ChatBubble = () => {
  return (
    <a
      className={styles.wrapper}
      href={site.social.github}
      rel="noreferrer"
      target="_blank"
      aria-label="GitHub profile"
    >
      <GitHubIcon className={styles.icon} />
    </a>
  );
};

export default ChatBubble;
