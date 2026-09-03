import { determineAvailabilityAndExpiry, FilterProgramFunctionProps, ValidProgram } from ".";
import { handleSortWithoutThe } from "../handleSortWithoutThe";

export const filterParentProgramValidity = ({
  allPrograms,
  programsToFilter,
  customExpiryDates,
}: FilterProgramFunctionProps): Record<string, ValidProgram> => {
  if (!programsToFilter || Object.keys(programsToFilter).length === 0) return {};

  const validPrograms = Object.entries(programsToFilter)
    .reduce<Array<[string, ValidProgram]>>((acc, [programId, programToFilter]) => {
      const program = allPrograms[programId];

      if (
        !program ||
        program.availability === "Unavailable" ||
        (program.programs && program.programs.length === 0)
      ) {
        return acc;
      }

      const { availability, isExpired, resolvedExpiryDate } = determineAvailabilityAndExpiry({
        programId: program._id,
        availability: program.availability,
        expiryDate: programToFilter.expiryDate,
        userProgram: programToFilter,
        customExpiryDates,
        programDefaultExpiry: program.expiryDate ?? undefined,
      });

      const programCopy = {
        ...program,
      };
      if (availability === "Unavailable") {
        programCopy.isExpired = true;
        programCopy.availability = "Unavailable";
      } else {
        programCopy.isExpired = isExpired;
        programCopy.availability = availability;
        // Store resolved expiry date for Rule 0 ceiling logic
        (programCopy as ValidProgram).resolvedExpiryDate = resolvedExpiryDate;
      }

      acc.push([programId, programCopy]);
      return acc;
    }, [])
    .toSorted(([, a], [, b]) => handleSortWithoutThe(a, b))
    .reduce(
      (obj, [id, program]) => {
        obj[id] = program;
        return obj;
      },
      {} as Record<string, ValidProgram>,
    );

  return validPrograms;
};
