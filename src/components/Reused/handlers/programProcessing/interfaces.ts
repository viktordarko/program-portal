import {
  Availabilites,
  CustomAvailability,
  ExpiryDateType,
  LoggedInUser,
  ModifiedProgramWithExpiryDetails,
  Program,
  ProgramsOfCombo,
  ProgramsOfUser,
  YYYYMMDD,
} from "@/interfaces";

// Base program processing props
interface ClassifyProgramProps {
  program: Program;
  userProgram: ProgramsOfUser;
  allPrograms: Record<string, Program>;
  customExpiryDates: LoggedInUser["customExpiryDates"];
  isExpired: boolean;
}

// Props for building program details with expiry information
export interface BuildProgramDetailsProps extends ClassifyProgramProps {
  expiryDate: Exclude<ExpiryDateType, null>;
  parentExpiryDate?: Exclude<ExpiryDateType, null>;
  parentType?: "Membership" | "Bundle";
  accessCeilingDate?: Exclude<ExpiryDateType, "default" | "same" | "Lifetime Access" | null>;
}
export interface ValidProgram extends Program {
  resolvedExpiryDate?: Exclude<ExpiryDateType, null> | undefined;
}

export interface AvailableProgramsResult {
  sortedParentPrograms: Record<string, ValidProgram>;
  sortedAllValidProgramInfo: Record<string, ValidProgram>;
}

// Program categorization result
export interface ProgramCategorizationResult {
  lifetimeAccessPrograms: ModifiedProgramWithExpiryDetails[];
  nonExpiredPrograms: ModifiedProgramWithExpiryDetails[];
  expiredPrograms: ModifiedProgramWithExpiryDetails[];
  nonExpiredCombos: ModifiedProgramWithExpiryDetails[];
  expiredCombos: ModifiedProgramWithExpiryDetails[];
  nonExpiredMemberships: ModifiedProgramWithExpiryDetails[];
  expiredMemberships: ModifiedProgramWithExpiryDetails[];
}

export interface HandleIncludedProgramProps {
  allPrograms: Record<string, Program>;
  allValidPrograms: Record<string, ValidProgram>;
  customExpiryDates: CustomAvailability;
  foundIncludedProgram: Program;
  includedProgram: ProgramsOfCombo;
  parentCombos?: string[];
  userProgram: ProgramsOfUser;
  parentExpiryDate?: Exclude<ExpiryDateType, null>;
  parentIsExpired?: boolean;
  accessCeilingDate?: Exclude<ExpiryDateType, "default" | "same" | "Lifetime Access" | null>;
}

export interface AddProgramsFunctionProps {
  program: Program;
  userProgram: ProgramsOfUser;
  allValidPrograms: Record<string, ValidProgram>;
  allPrograms: Record<string, Program>;
  customExpiryDates: CustomAvailability;
}

export interface FilterProgramFunctionProps {
  allPrograms: Record<string, Program>;
  programsToFilter: Record<string, ProgramsOfUser>;
  customExpiryDates: CustomAvailability;
}

export interface ValidateExpiryDateProps {
  expiryDate: Exclude<ExpiryDateType, null>;
}

interface BaseAvailabilityProps {
  userProgram: ProgramsOfUser;
  customExpiryDates: CustomAvailability;
  parentExpiryDate?: Exclude<ExpiryDateType, null>;
  parentIsExpired?: boolean;
  accessCeilingDate?: Exclude<ExpiryDateType, "default" | "same" | "Lifetime Access" | null>;
}

export interface DetermineAvailabilityAndExpiryProps extends BaseAvailabilityProps {
  programId: string;
  availability: Availabilites;
  expiryDate: Exclude<ExpiryDateType, null>;
  programDefaultExpiry?: Exclude<ExpiryDateType, null>;
  linkAddedAt?: YYYYMMDD; // ISO date - when this content was added to parent
}

export interface DetermineChildAvailabilityProps extends BaseAvailabilityProps {
  included: ProgramsOfCombo;
  program: Program;
}

export interface AvailabilityResponse {
  availability: Availabilites;
  isExpired: boolean;
  resolvedExpiryDate: Exclude<ExpiryDateType, null>;
}

export interface ResolveExpiryProps {
  expiryDate: Exclude<ExpiryDateType, null>;
  parentIsExpired?: boolean;
  originalAvailability?: Availabilites;
}
