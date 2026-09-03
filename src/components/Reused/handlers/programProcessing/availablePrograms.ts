import { LoggedInUser, Program } from "@/interfaces";

import {
  AddProgramsFunctionProps,
  AvailableProgramsResult,
  determineAvailabilityAndExpiry,
  establishCeiling,
  filterParentProgramValidity,
  handleIncludedProgram,
  ValidProgram,
} from ".";
import { handleSortWithoutThe } from "../handleSortWithoutThe";
import { getProgramType } from "./classification";

const addIncludedProgramsToValidList = ({
  program,
  userProgram,
  allValidPrograms,
  allPrograms,
  customExpiryDates,
}: AddProgramsFunctionProps) => {
  const parentProgramInValidList = allValidPrograms[program._id];

  // A parent can legitimately be absent from the valid list: filterParentProgramValidity
  // drops a combo whose *catalog document* is marked "Unavailable" — retired from sale —
  // even though the member still owns it. The server grants access to its contents
  // regardless; it never reads a program document's availability at all, only the combo
  // link's ("Available" | "Pending"). So the children must still be expanded.
  //
  // What must not happen is falling back to "unexpired parent, no ceiling", which is what
  // `?? false` / `?? undefined` did here: that silently switched off Rule 0's post-expiry
  // content lock for exactly those members, showing them content the server then refuses.
  // Resolve the parent's expiry from the ownership record instead, which is the same
  // source the server's validatePostExpiryContentLock starts from.
  const parentState =
    parentProgramInValidList ??
    determineAvailabilityAndExpiry({
      programId: program._id,
      availability: program.availability,
      expiryDate: userProgram.expiryDate,
      userProgram,
      customExpiryDates,
      programDefaultExpiry: program.expiryDate ?? undefined,
    });

  const parentIsExpired = parentState.isExpired ?? false;
  const parentExpiryDate =
    parentState.resolvedExpiryDate ?? parentProgramInValidList?.expiryDate ?? undefined;

  // Establish ceiling for nested content using shared utility
  const accessCeilingDate = parentExpiryDate
    ? establishCeiling({
        isExpired: parentIsExpired,
        resolvedExpiryDate: parentExpiryDate,
        existingCeiling: undefined,
      })
    : undefined;

  (program.programs ?? []).forEach((includedProgram) => {
    const found = allPrograms[includedProgram.programId];
    if (found && found.availability !== "Unavailable") {
      handleIncludedProgram({
        allPrograms,
        allValidPrograms,
        customExpiryDates,
        foundIncludedProgram: found,
        includedProgram,
        parentCombos: [userProgram.programId],
        userProgram,
        parentExpiryDate,
        parentIsExpired,
        accessCeilingDate,
      });
    }
  });
};

export const processUserProgramsForAvailability = (
  loggedInUser: LoggedInUser,
  allPrograms: Record<string, Program>,
): AvailableProgramsResult => {
  const userPrograms = loggedInUser.programs;
  const sortedParentPrograms = filterParentProgramValidity({
    allPrograms,
    programsToFilter: userPrograms,
    customExpiryDates: loggedInUser.customExpiryDates,
  });

  const allValidPrograms = { ...sortedParentPrograms };

  Object.entries(userPrograms).forEach(([programId, userProgram]) => {
    const programFound = allPrograms[programId];

    if (!programFound) return;
    if (getProgramType(programFound) === "Program") return;

    addIncludedProgramsToValidList({
      program: programFound,
      userProgram,
      allValidPrograms,
      allPrograms,
      customExpiryDates: loggedInUser.customExpiryDates,
    });
  });

  // Sort by name and rebuild object to preserve order
  const sortedArray = Object.entries(allValidPrograms).toSorted(([, a], [, b]) =>
    handleSortWithoutThe(a, b),
  );
  const sortedObject: Record<string, ValidProgram> = sortedArray.reduce(
    (acc, [key, value]) => {
      acc[key] = value;
      return acc;
    },
    {} as Record<string, ValidProgram>,
  );

  return {
    sortedParentPrograms,
    sortedAllValidProgramInfo: sortedObject,
  };
};
