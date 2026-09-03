import { Button, NeonContainer } from "@/components/Reused/atoms";
import { site } from "@/config/site";
import { useAuth } from "@/context/useAuth";

import styles from "./index.module.css";

/**
 * The front page explains what the demo is before asking anyone to sign in. Everything it
 * links to is real: the same routes the portal shipped with, running on seeded data.
 */
const DemoHome = () => {
  const { logIn, isAuthenticated } = useAuth();

  return (
    <div className={styles.main}>
      <h1>{site.name}</h1>
      <p>
        A portfolio rebuild of a video learning portal. Members own programs directly or through
        bundles and memberships nested several levels deep, and the app works out what each person
        can open today: inherited expiry dates, content activated on custom schedules, and content
        added after a membership lapsed.
      </p>
      <NeonContainer>
        <ul className={styles.features}>
          <li>Sign in, and a seeded profile with active, expired and pending programs appears.</li>
          <li>Open a program to watch it, take timestamped notes, and track module progress.</li>
          <li>The API is mocked in the browser; nothing you do leaves your device.</li>
        </ul>
      </NeonContainer>
      <div className={styles.actions}>
        {isAuthenticated ? (
          <Button withTheme link="/myprograms" isInternalLink>
            My Programs
          </Button>
        ) : (
          <Button withTheme onClick={logIn}>
            Sign in / create account
          </Button>
        )}
        <Button link="/memberships" isInternalLink>
          Membership tiers
        </Button>
        <Button link="/about" isInternalLink>
          About this demo
        </Button>
      </div>
    </div>
  );
};

export default DemoHome;
