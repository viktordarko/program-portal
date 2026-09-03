import { Availabilites, ExpiryDateType, LoggedInUser, Program, ProgramsOfUser } from "@/interfaces";

import { determineAvailabilityAndExpiry } from ".";

/**
 * Shared program classification utilities
 */

export interface ProgramClassificationResult {
  programType: "Membership" | "Bundle" | "Program";
  isExpired: boolean;
  availability: Availabilites;
  resolvedExpiryDate: Exclude<ExpiryDateType, null>;
}

export const getProgramType = (program: Program) =>
  program.isMembership ? "Membership" : program.isBundle ? "Bundle" : "Program";

/**
 * Classifies a user program and determines its expiry status
 */
export const classifyUserProgram = ({
  program,
  userProgram,
  customExpiryDates,
}: {
  program: Program;
  userProgram: ProgramsOfUser;
  customExpiryDates: LoggedInUser["customExpiryDates"];
}): ProgramClassificationResult => {
  const programType = getProgramType(program);

  const { availability, isExpired, resolvedExpiryDate } = determineAvailabilityAndExpiry({
    programId: program._id,
    availability: program.availability,
    expiryDate: userProgram.expiryDate,
    userProgram,
    customExpiryDates,
    programDefaultExpiry: program.expiryDate ?? undefined,
  });

  return {
    programType,
    isExpired,
    availability,
    resolvedExpiryDate,
  };
};

/**
 * Categorizes programs into lifetime, expired, and non-expired bundles or memberships
 */
export const categorizeProgramByExpiry = (
  userProgram: ProgramsOfUser,
  programType: "Membership" | "Bundle" | "Program",
  isExpired: boolean,
): "lifetime" | "nonExpired" | "expired" | "membership" | "bundle" => {
  // Handle combos (Memberships and Bundles) separately
  if (programType !== "Program") {
    return programType === "Membership" ? "membership" : "bundle";
  }

  // Handle Programs
  if (userProgram.expiryDate === "Lifetime Access") {
    return "lifetime";
  }

  return isExpired ? "expired" : "nonExpired";
};
