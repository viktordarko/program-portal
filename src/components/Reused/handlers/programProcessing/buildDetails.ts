import { handleExpiryText } from "@/components/UserProfile/handlers/handleExpiryText";
import { ModifiedProgramWithExpiryDetails } from "@/interfaces";

import { BuildProgramDetailsProps, determineChildAvailability, establishCeiling } from ".";
import { handleSortWithoutThe } from "../handleSortWithoutThe";
import { getProgramType } from "./classification";

export const buildProgramDetails = ({
  allPrograms,
  customExpiryDates,
  program,
  userProgram,
  expiryDate,
  isExpired,
  parentType,
  parentExpiryDate,
  accessCeilingDate,
}: BuildProgramDetailsProps): ModifiedProgramWithExpiryDetails => {
  const programType = getProgramType(program);

  const details: ModifiedProgramWithExpiryDetails = {
    _id: program._id,
    name: program.name,
    expiryDate,
    isExpired,
    expiryText: handleExpiryText({
      isExpired,
      programType,
      expiryDate,
      parentExpiryDate,
      parentType,
      customExpiryDate:
        program?.availability === "Pending" ? customExpiryDates[program._id] : undefined,
    }),
  };

  // Process nested programs if they exist
  if (program.programs?.length) {
    // Establish ceiling for nested content using shared utility
    const nestedCeiling = establishCeiling({
      isExpired,
      resolvedExpiryDate: expiryDate,
      existingCeiling: accessCeilingDate,
    });

    details.programs = program.programs
      .flatMap((included) => {
        const child = allPrograms[included.programId];
        if (!child) return [];

        const {
          availability,
          isExpired: childIsExpired,
          resolvedExpiryDate: childResolvedExpiryDate,
        } = determineChildAvailability({
          included,
          program: child,
          userProgram,
          customExpiryDates,
          parentExpiryDate: expiryDate,
          parentIsExpired: isExpired,
          accessCeilingDate: nestedCeiling,
        });

        if (availability === "Unavailable") return [];

        return [
          buildProgramDetails({
            allPrograms,
            customExpiryDates,
            program: child,
            userProgram,
            isExpired: childIsExpired,
            expiryDate: childResolvedExpiryDate,
            parentExpiryDate: expiryDate === "same" ? parentExpiryDate : expiryDate,
            parentType: programType === "Program" ? undefined : programType,
            accessCeilingDate: nestedCeiling,
          }),
        ];
      })
      .toSorted((a, b) => {
        const nameSort = handleSortWithoutThe(a, b);
        return nameSort === 0 ? a._id.localeCompare(b._id) : nameSort;
      });
  }

  return details;
};
