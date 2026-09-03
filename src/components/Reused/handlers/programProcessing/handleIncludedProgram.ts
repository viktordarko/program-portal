import { ProgramsOfCombo } from "@/interfaces";

import {
  determineChildAvailability,
  establishCeiling,
  HandleIncludedProgramProps,
  isExpiryValid,
} from ".";

export const handleIncludedProgram = ({
  allPrograms,
  allValidPrograms,
  customExpiryDates,
  foundIncludedProgram,
  includedProgram,
  parentCombos = [],
  userProgram,
  parentExpiryDate,
  parentIsExpired,
  accessCeilingDate,
}: HandleIncludedProgramProps) => {
  const { availability, isExpired, resolvedExpiryDate } = determineChildAvailability({
    included: includedProgram,
    program: foundIncludedProgram,
    userProgram,
    customExpiryDates,
    parentExpiryDate,
    parentIsExpired,
    accessCeilingDate,
  });

  const includedProgramCopy = {
    ...foundIncludedProgram,
    isIncludedOnCombo: [...parentCombos],
    availability,
    isExpired,
  };

  const { isValid: isParentValid } = isExpiryValid({
    expiryDate: userProgram.expiryDate,
  });

  if (isParentValid) {
    const existingProgram = allValidPrograms[includedProgramCopy._id];
    if (existingProgram) {
      // The same program can be reachable through more than one combo the member owns.
      // Prefer the grant that actually gives access: an expired path must never revoke a
      // valid one, whichever order the catalog data happens to resolve them in. Note an
      // expired link can still be tagged "Now Playing" — availability and expiry are
      // computed independently — which is how a stale duplicate used to win.
      const wouldRevokeValidGrant = includedProgramCopy.isExpired && !existingProgram.isExpired;
      const improvesOnExisting =
        includedProgramCopy.availability === "Now Playing" ||
        includedProgramCopy.availability === "Coming Soon" ||
        existingProgram.isExpired;

      if (!wouldRevokeValidGrant && improvesOnExisting) {
        existingProgram.availability = includedProgramCopy.availability;
        existingProgram.isExpired = includedProgramCopy.isExpired;
        existingProgram.isIncludedOnCombo = includedProgramCopy.isIncludedOnCombo;
      }
    } else {
      allValidPrograms[includedProgramCopy._id] = includedProgramCopy;
    }
  }

  const isNestedCombo =
    includedProgramCopy.availability !== "Unavailable" &&
    (includedProgramCopy.isMembership === true || includedProgramCopy.isBundle === true) &&
    includedProgramCopy.programs?.length;
  if (isNestedCombo) {
    // Establish ceiling for nested content using shared utility
    const nestedCeiling = establishCeiling({
      isExpired,
      resolvedExpiryDate,
      existingCeiling: accessCeilingDate,
    });

    includedProgramCopy.programs?.forEach((nested: ProgramsOfCombo) => {
      const nestedProgram = allPrograms[nested.programId];
      if (nestedProgram && parentCombos.length < 10) {
        handleIncludedProgram({
          allPrograms,
          allValidPrograms,
          customExpiryDates,
          foundIncludedProgram: nestedProgram,
          includedProgram: nested,
          parentCombos: [includedProgram.programId, ...parentCombos],
          userProgram,
          parentExpiryDate:
            includedProgram.expiryDate === "same" ? parentExpiryDate : resolvedExpiryDate,
          parentIsExpired: isExpired,
          accessCeilingDate: nestedCeiling,
        });
      }
    });
  }
};
