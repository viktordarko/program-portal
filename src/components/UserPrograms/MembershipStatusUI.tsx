import { Program } from "@/interfaces";
import { cssVars } from "@/utilities/cssVars";
import { getMembershipConfig } from "@/utilities/membershipsConfig";

import styles from "./MembershipStatusUI.module.css";

interface MembershipStatusUIProps {
  memberships: Program[];
}

const MembershipStatusUI = ({ memberships }: MembershipStatusUIProps) => {
  if (!memberships || memberships.length === 0) {
    return null;
  }

  return (
    <div className={styles.statusContainer}>
      {memberships.map((membership) => {
        const config = getMembershipConfig(membership._id);
        if (!config) return null;

        return (
          <div
            key={membership._id}
            className={styles.statusCard}
            style={cssVars({ "--membership-color": config.color })}
          >
            <h3 className={styles.membershipName}>{config.name}</h3>
            <div className={styles.colorIndicator}>✓</div>
          </div>
        );
      })}
    </div>
  );
};

export default MembershipStatusUI;
