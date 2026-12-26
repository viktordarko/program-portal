import { site } from "@/config/site";

import styles from "./Enter/index.module.css";
import { Button } from "./Reused/atoms";

const NotFound = () => (
  <section className={styles.page}>
    <title>{`Page not found | ${site.name}`}</title>
    <meta name="robots" content="noindex" />
    <h1>There is no page here</h1>
    <p>The link may be old, or mistyped. Every film and every director is one step away.</p>
    <div className={styles.actions}>
      <Button theme="solid" link="/landing" isInternalLink>
        See the directors
      </Button>
      <Button link="/" isInternalLink>
        Go to the front page
      </Button>
    </div>
  </section>
);

export default NotFound;
