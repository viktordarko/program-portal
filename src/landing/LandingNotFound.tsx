import { Button } from "@/components/Reused/atoms";
import { site } from "@/config/site";

import door from "../components/Enter/index.module.css";

/** A slug with no page behind it. */
const LandingNotFound = () => (
  <section className={door.page}>
    <title>{`No such page | ${site.name}`}</title>
    <h1>Nobody by that name</h1>
    <p>
      There is no page at this address. Everyone in the festival is on the directors&apos; page.
    </p>
    <div className={door.actions}>
      <Button theme="solid" link="/landing" isInternalLink>
        See the directors
      </Button>
    </div>
  </section>
);

export default LandingNotFound;
