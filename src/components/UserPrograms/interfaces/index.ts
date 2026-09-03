import { ScrollPosition } from "react-lazy-load-image-component";

import {
  AvailableProgramsResult,
  ValidProgram,
} from "@/components/Reused/handlers/programProcessing";
import { MembershipLevelProps, Program, ProgramsOfUser } from "@/interfaces";

export interface ProgramComponentProps {
  program: Program;
  locked: boolean | undefined;
  gridArea?: string;
  scrollPosition: ScrollPosition;
}

export interface GenerateImageProps {
  program: Program;
  disabled: boolean | undefined;
}

export interface ProgramsGridProps {
  filteredPrograms: Record<string, Program>;
  optionalId?: string;
  resetSearch?: () => void;
}

export interface ProgramsSearchBarProps {
  sortedAllValidProgramInfo: Record<string, ValidProgram>;
  setSearchResults: (programs: Record<string, Program>) => void;
  resetSearch: () => void;
}

export interface MembershipsAndProgramsProps extends AvailableProgramsResult {
  membershipLevel: MembershipLevelProps;
  userPrograms?: Record<string, ProgramsOfUser>;
}
