import { useAllPrograms } from "@/hooks/useAllPrograms";
import { Program } from "@/interfaces";

export const useMembershipsInfo = (): Record<string, Program> | undefined => {
  const { allPrograms } = useAllPrograms();

  if (!allPrograms) return undefined;

  const membershipsObject: Record<string, Program> = {};
  Object.entries(allPrograms).forEach(([programId, program]) => {
    if (program.isMembership && program.availability === "Available") {
      membershipsObject[programId] = program;
    }
  });

  return membershipsObject;
};
