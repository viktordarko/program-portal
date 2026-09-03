import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { handleFilterAndSortValidPrograms } from "@/components/Reused/handlers";
import { ValidProgram } from "@/components/Reused/handlers/programProcessing";
import { Program } from "@/interfaces";

export const useFilteredPrograms = (
  sortedAllValidProgramInfo: Record<string, ValidProgram>,
  comboParam: string | null,
) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [manualFilteredPrograms, setManualFilteredPrograms] = useState<Record<string, Program>>({});

  const filteredPrograms = useMemo(() => {
    if (!comboParam) return manualFilteredPrograms;
    const comboProgram = sortedAllValidProgramInfo[comboParam];
    return handleFilterAndSortValidPrograms(
      sortedAllValidProgramInfo,
      comboProgram?.programs ?? [],
    );
  }, [comboParam, sortedAllValidProgramInfo, manualFilteredPrograms]);

  const resetSearch = () => {
    setManualFilteredPrograms({});
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("combo");
    setSearchParams(newParams, { replace: true });
  };

  const setSearchResults = (programs: Record<string, Program>) => {
    // Clear combo param when searching, preserving other params
    if (comboParam) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("combo");
      setSearchParams(newParams, { replace: true });
    }
    setManualFilteredPrograms(programs);
  };

  return {
    filteredPrograms,
    setFilteredPrograms: setManualFilteredPrograms,
    setSearchResults,
    resetSearch,
  };
};
