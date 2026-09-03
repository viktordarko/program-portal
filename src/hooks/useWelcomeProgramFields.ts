import { useQuery } from "@tanstack/react-query";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { BufferPageProgramInfo } from "@/interfaces";

const fetchWelcomeProgramFields = async (programId: string): Promise<BufferPageProgramInfo> => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/get-welcome-program/${programId}`,
    );
    if (!response.ok) {
      throw new Error("Failed to fetch welcome program fields");
    }
    return await parseJson<BufferPageProgramInfo>(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Error fetching welcome program fields: ${error.message}`
        : "Error fetching welcome program fields";
    throw new Error(errorMessage, { cause: error });
  }
};

export const useWelcomeProgramFields = (programId?: string, shouldFetch = false) => {
  const { data: welcomeProgramFields, isLoading: isWelcomePending } = useQuery({
    queryKey: ["welcomeProgramFields", programId],
    queryFn: () => fetchWelcomeProgramFields(programId!),
    enabled: !!programId && shouldFetch,
    staleTime: Infinity,
    retry: 1,
  });
  return { welcomeProgramFields, isWelcomePending };
};
