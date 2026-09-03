import { isExpiryValid } from "@/components/Reused/handlers/programProcessing";
import { MembershipLevelProps, ProgramsOfUser } from "@/interfaces";
import { MEMBERSHIPS_CONFIG } from "@/utilities/membershipsConfig";
import { selectedProgram } from "@/utilities/programdata";

export const handleMembershipLevel = ({
  userPrograms,
}: {
  userPrograms: Record<string, ProgramsOfUser>;
}): MembershipLevelProps => {
  const { requirement } = selectedProgram;

  let levelObject = {
    level: 0,
    membershipText: "Not currently on a Membership",
    color: "#e0e0e0",
    isAuthorized: false,
  };

  for (const [programId, program] of Object.entries(userPrograms)) {
    if (!program.isMembership) continue;

    // Was a hand-rolled dayjs comparison that only special-cased "Lifetime Access".
    // `dayjs("default")` is an Invalid Date, so a membership carrying the perfectly legal
    // "default" expiry compared false and was skipped, dropping a paying member to level
    // 0 and hiding their tier-gated navigation. isExpiryValid is what every other
    // consumer uses and handles all four expiry kinds.
    if (isExpiryValid({ expiryDate: program.expiryDate }).isExpired) continue;

    // O(1) lookup using Record instead of .find() on array
    const config = MEMBERSHIPS_CONFIG[programId];
    if (!config || config.level === null) continue;

    // update if higher level
    if (config.level > levelObject.level) {
      levelObject = {
        level: config.level,
        membershipText: config.name,
        color: config.color,
        isAuthorized: config.level >= requirement.level,
      };
    }
  }

  return levelObject;
};
