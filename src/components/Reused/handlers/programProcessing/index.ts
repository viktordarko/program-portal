// Core processing functions
export { processUserProgramsForAvailability } from "./availablePrograms";
export { processUserProgramsForDisplay } from "./core";

// Shared validation utilities

// Classification utilities
export { categorizeProgramByExpiry, classifyUserProgram, getProgramType } from "./classification";

// Detail building utilities
export { buildProgramDetails } from "./buildDetails";
export { filterParentProgramValidity } from "./filterParentProgramValidity";
export { handleIncludedProgram } from "./handleIncludedProgram";
export {
  determineAvailabilityAndExpiry,
  determineChildAvailability,
  establishCeiling,
  isExpiryValid,
} from "./isExpiryValid";

// Type definitions
export type {
  AddProgramsFunctionProps,
  AvailabilityResponse,
  AvailableProgramsResult,
  BuildProgramDetailsProps,
  DetermineAvailabilityAndExpiryProps,
  DetermineChildAvailabilityProps,
  FilterProgramFunctionProps,
  HandleIncludedProgramProps,
  ProgramCategorizationResult,
  ResolveExpiryProps,
  ValidateExpiryDateProps,
  ValidProgram,
} from "./interfaces";
