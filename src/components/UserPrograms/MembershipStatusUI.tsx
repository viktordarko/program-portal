import { Link } from "react-router-dom";

import { getMembershipConfig } from "@/config/membershipTiers";
import { Program } from "@/interfaces";
import { cssVars } from "@/utilities/cssVars";

import styles from "./MembershipStatusUI.module.css";

/** The passes the member holds, as ticket stubs. Each opens everything on it. */
const MembershipStatusUI = ({ memberships }: { memberships: Program[] }) => {
  if (memberships.length === 0) return null;

  return (
    <ul className={styles.stubs}>
      {memberships.map((membership) => {
        const config = getMembershipConfig(membership._id);
        if (!config) return null;

        return (
          <li key={membership._id}>
            <Link
              to={`/myprograms?combo=${membership._id}`}
              className={styles.stub}
              style={cssVars({ "--membership-color": config.color, "--color-text": config.ink })}
            >
              <span className={styles.label}>You hold the</span>
              <span className={styles.name}>{config.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default MembershipStatusUI;
