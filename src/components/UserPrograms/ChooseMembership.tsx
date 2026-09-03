import { clsx } from "clsx";
import React, { useMemo } from "react";

import { ValidProgram } from "@/components/Reused/handlers/programProcessing";
import {
  getIndependentMemberships,
  getTieredMemberships,
  MEMBERSHIPS_CONFIG,
} from "@/utilities/membershipsConfig";

import styles from "./ChooseMembership.module.css";
import { useMembershipsInfo } from "./helpers/getMembershipsInfo";
import { MembershipsAndProgramsProps } from "./interfaces";
import MembershipStatusUI from "./MembershipStatusUI";
import ProgramHOC from "./ProgramHOC";
import ProgramsGrid from "./ProgramsGrid";

const ChooseMembership = ({
  sortedParentPrograms,
  sortedAllValidProgramInfo,
  membershipLevel,
  userPrograms,
}: MembershipsAndProgramsProps) => {
  const memberships = useMembershipsInfo();
  const tieredMemberships = getTieredMemberships();
  const independentMemberships = getIndependentMemberships();

  // Create Sets for O(1) membership filtering
  const tieredMembershipIds = useMemo(
    () => new Set(tieredMemberships.map((m) => m.id)),
    [tieredMemberships],
  );
  const independentMembershipIds = useMemo(
    () => new Set(independentMemberships.map((m) => m.id)),
    [independentMemberships],
  );

  const checkLevel = (id: string) => {
    const membershipConfig = MEMBERSHIPS_CONFIG[id];
    if (!membershipConfig || membershipConfig.level === null) return false;
    return membershipConfig.level > membershipLevel.level;
  };

  // Filter tiered memberships to display
  const tieredMembershipsToDisplay = useMemo(
    () =>
      memberships
        ? Object.values(memberships).filter((membership) => tieredMembershipIds.has(membership._id))
        : [],
    [memberships, tieredMembershipIds],
  );

  // Filter independent memberships to display
  const independentMembershipsToDisplay = useMemo(
    () =>
      memberships
        ? Object.values(memberships).filter((membership) =>
            independentMembershipIds.has(membership._id),
          )
        : [],
    [memberships, independentMembershipIds],
  );

  // Pre-compute programs grouped by membership ID for O(1) lookup instead of filtering for each membership
  const programsByMembership = useMemo(() => {
    const grouped: Record<string, ValidProgram[]> = {};

    if (!sortedAllValidProgramInfo) return grouped;

    // Build object of membership ID -> programs included in that combo
    Object.values(sortedAllValidProgramInfo).forEach((program) => {
      if (program.availability === "Now Playing" && program.isIncludedOnCombo?.length) {
        program.isIncludedOnCombo.forEach((membershipId) => {
          (grouped[membershipId] ??= []).push(program);
        });
      }
    });

    return grouped;
  }, [sortedAllValidProgramInfo]);

  // Get the highest tier membership owned by user
  const highestTieredMembership =
    tieredMembershipsToDisplay?.find(
      (m) =>
        MEMBERSHIPS_CONFIG[m._id]?.level === membershipLevel.level &&
        userPrograms?.[m._id]?.isMembership,
    ) ?? null;

  return (
    <>
      <h2 className={styles.subtitle}>Memberships</h2>
      <MembershipStatusUI memberships={highestTieredMembership ? [highestTieredMembership] : []} />
      <div className={styles.mainGrid}>
        {tieredMembershipsToDisplay?.map((membership) => (
          <React.Fragment key={membership._id}>
            <ProgramHOC
              program={membership}
              locked={checkLevel(membership._id)}
              gridArea={styles[membership._id]}
            />
            <div className={clsx(styles.nowPlaying, styles[`nowPlaying-${membership._id}`])}>
              <ProgramsGrid
                filteredPrograms={(programsByMembership[membership._id] ?? []).reduce(
                  (acc, p) => {
                    acc[p._id] = p;
                    return acc;
                  },
                  {} as Record<string, ValidProgram>,
                )}
              />
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Independent Memberships Section */}
      {independentMemberships && independentMemberships.length > 0 && (
        <>
          <h2 className={styles.subtitle}>Other Memberships</h2>
          {independentMembershipsToDisplay && independentMembershipsToDisplay.length > 0 && (
            <MembershipStatusUI
              memberships={independentMembershipsToDisplay.filter(
                (m) => userPrograms?.[m._id]?.isMembership,
              )}
            />
          )}
          <div className={styles.independentGrid}>
            {independentMemberships?.map((membershipConfig) => {
              const membership = memberships?.[membershipConfig.id];
              if (!membership) return null;

              const isOwned = !!userPrograms?.[membershipConfig.id]?.isMembership;

              return (
                <React.Fragment key={membershipConfig.id}>
                  <ProgramHOC
                    program={membership}
                    locked={!isOwned}
                    gridArea={styles[membership._id]}
                  />
                </React.Fragment>
              );
            })}
          </div>
        </>
      )}

      <h2 className={styles.subtitle}>Individual Programs:</h2>
      <ProgramsGrid
        filteredPrograms={Object.entries(sortedParentPrograms).reduce(
          (acc, [id, program]) => {
            if (!MEMBERSHIPS_CONFIG[program._id]) {
              acc[id] = program;
            }
            return acc;
          },
          {} as Record<string, ValidProgram>,
        )}
      />
    </>
  );
};

export default ChooseMembership;
