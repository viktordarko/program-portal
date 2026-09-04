import { Link } from "react-router-dom";

import { Button, NeonContainer } from "@/components/Reused/atoms";

import { LANDING_SLUGS } from "./content";
import styles from "./styles/LandingIndex.module.css";

const PAGE_LABELS: Record<string, { title: string; blurb: string }> = {
  "program-a": {
    title: "Launch Playbook",
    blurb:
      "A single-program sales page: hero, marquee, gallery, countdown and two calls to action.",
  },
  "tier-3": {
    title: "All-Access Membership",
    blurb:
      "A membership page whose cards link back into the portal, with a light-themed signup form.",
  },
};

/**
 * The directory for `/landing`. These pages are rendered from JSON documents by a published
 * npm package rather than written as components, which is the thing worth showing here.
 */
const LandingIndex = () => (
  <div className={styles.main}>
    <h1>Landing pages</h1>
    <p>
      Each page below is a JSON document rendered by{" "}
      <a
        href="https://www.npmjs.com/package/@viktordarko/fullmode-renderer"
        target="_blank"
        rel="noreferrer"
      >
        @viktordarko/fullmode-renderer
      </a>
      , a package I publish. Marketing pages ship as content, not as code: a new page is a new
      document, not a new deploy of a component.
    </p>
    <NeonContainer>
      <ul className={styles.pages}>
        {LANDING_SLUGS.map((slug) => (
          <li key={slug}>
            <Link className={styles.pageLink} to={`/landing/${slug}`}>
              {PAGE_LABELS[slug]?.title ?? slug}
            </Link>
            <span>{PAGE_LABELS[slug]?.blurb}</span>
          </li>
        ))}
      </ul>
    </NeonContainer>
    <div className={styles.actions}>
      <Button link="/landing/signup" isInternalLink>
        The signup form
      </Button>
      <Button link="/landing/program-a/testimonials" isInternalLink>
        A testimonial gallery
      </Button>
    </div>
  </div>
);

export default LandingIndex;
