import { ModulesStatus } from "../../ProgramVideos/interfaces";

interface VideoStatusParams {
  module: string;
  modulesStatus: ModulesStatus;
  editModulesStatus: (modulesStatus: ModulesStatus) => void;
  programId: string;
  setTrue?: boolean;
}

export const handleVideoStatus = ({
  module,
  modulesStatus,
  editModulesStatus,
  programId,
  setTrue = false,
}: VideoStatusParams): void => {
  if (!module || !programId) {
    return;
  }
  // Check if the module exists in the modulesStatus object and toggles or sets to true.
  const newModulesStatus = modulesStatus ? { ...modulesStatus } : {};

  if (newModulesStatus[module] && setTrue) {
    return;
  }

  if (!newModulesStatus[module] || setTrue) {
    newModulesStatus[module] = true;
  } else {
    newModulesStatus[module] = false;
  }
  editModulesStatus(newModulesStatus);
};
