import { LoggedInUser, ModifiedProgramWithExpiryDetails, Program } from "@/interfaces";

import { buildProgramDetails, ProgramCategorizationResult } from ".";
import { handleSortWithoutThe } from "../handleSortWithoutThe";
import { categorizeProgramByExpiry, classifyUserProgram } from "./classification";

export const processUserProgramsForDisplay = (
  loggedInUser: LoggedInUser,
  allPrograms: Record<string, Program>,
): ProgramCategorizationResult => {
  const lifetimeAccessPrograms: ModifiedProgramWithExpiryDetails[] = [];
  const nonExpiredPrograms: ModifiedProgramWithExpiryDetails[] = [];
  const expiredPrograms: ModifiedProgramWithExpiryDetails[] = [];
  const nonExpiredCombos: ModifiedProgramWithExpiryDetails[] = [];
  const expiredCombos: ModifiedProgramWithExpiryDetails[] = [];
  const nonExpiredMemberships: ModifiedProgramWithExpiryDetails[] = [];
  const expiredMemberships: ModifiedProgramWithExpiryDetails[] = [];

  const allUserPrograms = loggedInUser.programs || {};

  for (const [programId, userProgram] of Object.entries(allUserPrograms)) {
    const program = allPrograms[programId];
    if (!program) continue;

    const { programType, isExpired, availability, resolvedExpiryDate } = classifyUserProgram({
      program,
      userProgram,
      customExpiryDates: loggedInUser.customExpiryDates,
    });

    if (availability === "Unavailable") continue;

    // Build program details with full nesting
    const programDetails = buildProgramDetails({
      isExpired,
      program,
      expiryDate: resolvedExpiryDate,
      allPrograms: allPrograms ?? {},
      userProgram,
      customExpiryDates: loggedInUser.customExpiryDates,
    });

    // Categorize based on program type and expiry status
    const category = categorizeProgramByExpiry(userProgram, programType, programDetails.isExpired);

    switch (category) {
      case "lifetime":
        lifetimeAccessPrograms.push(programDetails);
        break;
      case "nonExpired":
        nonExpiredPrograms.push(programDetails);
        break;
      case "expired":
        expiredPrograms.push(programDetails);
        break;
      case "bundle":
        (isExpired ? expiredCombos : nonExpiredCombos).push(programDetails);
        break;
      case "membership":
        (isExpired ? expiredMemberships : nonExpiredMemberships).push(programDetails);
        break;
    }
  }

  // Sort all categories
  return {
    lifetimeAccessPrograms: lifetimeAccessPrograms.toSorted(handleSortWithoutThe),
    nonExpiredPrograms: nonExpiredPrograms.toSorted(handleSortWithoutThe),
    expiredPrograms: expiredPrograms.toSorted(handleSortWithoutThe),
    nonExpiredCombos: nonExpiredCombos.toSorted(handleSortWithoutThe),
    expiredCombos: expiredCombos.toSorted(handleSortWithoutThe),
    nonExpiredMemberships: nonExpiredMemberships.toSorted(handleSortWithoutThe),
    expiredMemberships: expiredMemberships.toSorted(handleSortWithoutThe),
  };
};
