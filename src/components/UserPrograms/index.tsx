import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { useLoggedInUser } from "@/context/useLoggedInUser";

import { ValidProgram } from "../Reused/handlers/programProcessing";
import Loader from "../Reused/Loader";
import ChooseMembership from "./ChooseMembership";
import useAvailablePrograms from "./hooks/useAvailablePrograms";
import { useFilteredPrograms } from "./hooks/useFilteredPrograms";
import styles from "./index.module.css";
import NoPrograms from "./NoPrograms";
import ProgramsGrid from "./ProgramsGrid";
import ProgramsSearchBar from "./ProgramsSearchBar";

const UserPrograms = () => {
  const loggedInUser = useLoggedInUser();
  const [searchParams] = useSearchParams();
  const comboParam = searchParams.get("combo");

  const { sortedParentPrograms, sortedAllValidProgramInfo } = useAvailablePrograms({
    loggedInUser,
  });
  const { filteredPrograms, setSearchResults, resetSearch } = useFilteredPrograms(
    sortedAllValidProgramInfo ?? {},
    comboParam,
  );

  // Memoize filtered non-expired programs for SearchBar
  const nonExpiredPrograms = useMemo(() => {
    if (!sortedAllValidProgramInfo) return {};
    const nonExpired: Record<string, ValidProgram> = {};
    for (const [key, program] of Object.entries(sortedAllValidProgramInfo)) {
      if (!program.isExpired) {
        nonExpired[key] = program;
      }
    }
    return nonExpired;
  }, [sortedAllValidProgramInfo]);

  if (!sortedAllValidProgramInfo || !sortedParentPrograms) {
    return <Loader />;
  }

  if (
    !loggedInUser.programs ||
    Object.keys(loggedInUser.programs).length === 0 ||
    Object.keys(sortedParentPrograms).length === 0
  ) {
    return (
      <div className={styles.wrapper}>
        <NoPrograms />
      </div>
    );
  }
  return (
    <div className={styles.wrapper}>
      <ProgramsSearchBar
        sortedAllValidProgramInfo={nonExpiredPrograms}
        setSearchResults={setSearchResults}
        resetSearch={resetSearch}
      />
      {Object.keys(filteredPrograms).length <= 0 ? (
        <ChooseMembership
          sortedParentPrograms={sortedParentPrograms}
          sortedAllValidProgramInfo={sortedAllValidProgramInfo}
          membershipLevel={loggedInUser.userLevel}
          userPrograms={loggedInUser.programs}
        />
      ) : (
        <ProgramsGrid
          filteredPrograms={filteredPrograms}
          resetSearch={resetSearch}
          optionalId={sortedAllValidProgramInfo[comboParam ?? ""]?.name}
        />
      )}
    </div>
  );
};

export default UserPrograms;
