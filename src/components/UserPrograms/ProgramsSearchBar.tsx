import { memo } from "react";

import SearchBar from "../Reused/SearchBar";
import { ProgramsSearchBarProps } from "./interfaces";

const MemoizedSearchBar = memo(SearchBar);

const ProgramsSearchBar = ({
  sortedAllValidProgramInfo,
  setSearchResults,
  resetSearch,
}: ProgramsSearchBarProps) => {
  return (
    <MemoizedSearchBar
      allPrograms={sortedAllValidProgramInfo}
      setSelection={setSearchResults}
      defaultInitialValue={{}}
      resetFunction={resetSearch}
    />
  );
};

export default ProgramsSearchBar;
