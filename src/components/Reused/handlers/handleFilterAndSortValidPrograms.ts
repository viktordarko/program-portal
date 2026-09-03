import { Program, ProgramsOfCombo } from "@/interfaces";

import { handleSortWithoutThe } from ".";

export const handleFilterAndSortValidPrograms = (
  allPrograms: Record<string, Program>,
  programsToFilter: ProgramsOfCombo[],
): Record<string, Program> => {
  if (programsToFilter.length === 0 || Object.keys(allPrograms).length === 0) return {};

  return programsToFilter
    .reduce<Array<[string, Program]>>((acc, { programId }) => {
      const program = allPrograms[programId];
      if (
        program &&
        program.availability !== "Unavailable" &&
        (!program.programs || program.programs.length > 0)
      ) {
        acc.push([program._id, program]);
      }
      return acc;
    }, [])
    .toSorted(([, a], [, b]) => handleSortWithoutThe(a, b))
    .reduce(
      (obj, [id, program]) => {
        obj[id] = program;
        return obj;
      },
      {} as Record<string, Program>,
    );
};
