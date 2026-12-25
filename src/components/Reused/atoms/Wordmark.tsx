import { site } from "@/config/site";

import styles from "./Wordmark.module.css";

/**
 * The site's name as its logo. The dot is a cue mark: the circle that flashes in the top corner
 * of a film print to tell the projectionist the reel is about to change.
 */
const Wordmark = () => (
  <span className={styles.wordmark}>
    {site.name}
    <span className={styles.cue} aria-hidden="true" />
  </span>
);

export default Wordmark;
