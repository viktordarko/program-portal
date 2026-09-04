import { Link } from "react-router-dom";

import { Button, NeonContainer } from "@/components/Reused/atoms";

import styles from "./styles/LandingIndex.module.css";

/** A slug with no page document behind it. */
const LandingNotFound = () => (
  <div className={styles.main}>
    <h1>No such page</h1>
    <NeonContainer>
      <p>
        That landing page does not exist in this demo. <Link to="/landing">See what does</Link>.
      </p>
    </NeonContainer>
    <Button withTheme link="/landing" isInternalLink>
      Back to the landing pages
    </Button>
  </div>
);

export default LandingNotFound;
