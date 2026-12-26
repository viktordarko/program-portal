import { useMemo } from "react";

import { accessTerms, LIFETIME, processUserProgramsForDisplay } from "@/components/Reused/handlers";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { LoggedInUser, ModifiedProgramWithExpiryDetails } from "@/interfaces";

/** Main hook: classifies programs into lifetime, non-expired, expired, combos */
export const useUserPrograms = (loggedInUser: LoggedInUser) => {
  const { allPrograms } = useAllPrograms();

  return useMemo(() => {
    if (!allPrograms) {
      return {
        lifetimeAccessPrograms: [],
        nonExpiredPrograms: [],
        expiredPrograms: [],
        nonExpiredCombos: [],
        expiredCombos: [],
        nonExpiredMemberships: [],
        expiredMemberships: [],
      };
    }

    const terms = accessTerms(loggedInUser, allPrograms);
    /**
     * The engine dates every path to a film on its own, so one film could read "until June" here
     * and "yours to keep" further down. What counts for the member is the better of the two.
     */
    const reconcile = (
      program: ModifiedProgramWithExpiryDetails,
    ): ModifiedProgramWithExpiryDetails => {
      const { _id, programs } = program;
      const own =
        allPrograms[_id]?.availability === "Coming Soon"
          ? { expiryText: "Coming soon" }
          : terms[_id] === LIFETIME
            ? { expiryText: "Yours to keep", isExpired: false }
            : {};
      return {
        ...program,
        ...own,
        ...(programs ? { programs: programs.map((nested) => reconcile(nested)) } : {}),
      };
    };

    const held = processUserProgramsForDisplay(loggedInUser, allPrograms);
    return {
      lifetimeAccessPrograms: held.lifetimeAccessPrograms.map(reconcile),
      nonExpiredPrograms: held.nonExpiredPrograms.map(reconcile),
      expiredPrograms: held.expiredPrograms.map(reconcile),
      nonExpiredCombos: held.nonExpiredCombos.map(reconcile),
      expiredCombos: held.expiredCombos.map(reconcile),
      nonExpiredMemberships: held.nonExpiredMemberships.map(reconcile),
      expiredMemberships: held.expiredMemberships.map(reconcile),
    };
  }, [allPrograms, loggedInUser]);
};
