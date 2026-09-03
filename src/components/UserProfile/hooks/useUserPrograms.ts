import { useMemo } from "react";

import { processUserProgramsForDisplay } from "@/components/Reused/handlers";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { LoggedInUser } from "@/interfaces";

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

    return processUserProgramsForDisplay(loggedInUser, allPrograms);
  }, [allPrograms, loggedInUser]);
};
