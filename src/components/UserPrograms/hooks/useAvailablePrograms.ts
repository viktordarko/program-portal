import { useMemo } from "react";

import { accessTerms, processUserProgramsForAvailability } from "@/components/Reused/handlers";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { LoggedInUser } from "@/interfaces";

const NOTHING_YET = {
  sortedAllValidProgramInfo: undefined,
  sortedParentPrograms: undefined,
  terms: undefined,
};

const useAvailablePrograms = ({ loggedInUser }: { loggedInUser: LoggedInUser | null }) => {
  const { allPrograms } = useAllPrograms();

  return useMemo(() => {
    if (!allPrograms || Object.keys(allPrograms).length === 0 || !loggedInUser) return NOTHING_YET;
    return {
      ...processUserProgramsForAvailability(loggedInUser, allPrograms),
      terms: accessTerms(loggedInUser, allPrograms),
    };
  }, [loggedInUser, allPrograms]);
};

export default useAvailablePrograms;
