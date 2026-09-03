import { ExpiryDateType, LoggedInUser, ModifiedProgramWithExpiryDetails } from "@/interfaces";

export interface ComboDivProps {
  combo: ModifiedProgramWithExpiryDetails;
  renderToggle: boolean;
}

export interface ProgramItemProps {
  program: ModifiedProgramWithExpiryDetails;
  mainClass: string;
  children?: React.ReactNode;
}

export interface NestedProgramsProps {
  programs: ModifiedProgramWithExpiryDetails[];
}

export interface FormComponentProps {
  loggedInUser: LoggedInUser;
  logOut: () => void;
}

export interface ExpiryTextProps {
  isExpired: boolean;
  programType: "Membership" | "Bundle" | "Program";
  expiryDate: ExpiryDateType;
  parentExpiryDate?: ExpiryDateType;
  parentType?: "Membership" | "Bundle";
  customExpiryDate?: ExpiryDateType;
}
