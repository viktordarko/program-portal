import { useMemo } from "react";

import { processUserProgramsForAvailability } from "@/components/Reused/handlers";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { LoggedInUser } from "@/interfaces";

const useAvailablePrograms = ({ loggedInUser }: { loggedInUser: LoggedInUser | null }) => {
  const { allPrograms } = useAllPrograms();

  const sortedUserPrograms = useMemo(() => {
    if (!allPrograms || Object.keys(allPrograms).length === 0 || !loggedInUser) {
      return {
        sortedAllValidProgramInfo: undefined,
        sortedParentPrograms: undefined,
      };
    }

    return processUserProgramsForAvailability(loggedInUser, allPrograms);
  }, [loggedInUser, allPrograms]);

  return sortedUserPrograms;
};

export default useAvailablePrograms;
