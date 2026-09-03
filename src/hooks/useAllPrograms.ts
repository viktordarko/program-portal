import { useQuery } from "@tanstack/react-query";

import { fetchWithETag } from "@/components/Reused/handlers/apiHandlers";
import { Program } from "@/interfaces";

// Raw API shape (allPrograms will arrive as array from backend)
interface ApiProgramsResponse {
  allPrograms: Program[];
  featuredPrograms: Record<1 | 2 | 3, string | null>;
}

// Transformed shape used internally (serializable object)
interface ProgramsDataInterface {
  allPrograms: Record<string, Program> | undefined;
  featuredPrograms: Record<1 | 2 | 3, string | null> | undefined;
  isProgramsLoading?: boolean;
}

// Create a function to fetch all programs, and featured programs
const fetchProgramsAndFeatured = async (): Promise<ProgramsDataInterface> => {
  try {
    const endpoint = `${import.meta.env.VITE_BACKEND_URL}/api/get-all-programs-and-featured`;

    const data = await fetchWithETag<ApiProgramsResponse>(
      endpoint,
      "allProgramsAndFeatured",
      "programsETag",
    );
    if (Array.isArray(data.allPrograms)) {
      // Transform array to Record object - objects are serializable for React Query cache
      const allProgramsObject = data.allPrograms.reduce((acc: Record<string, Program>, program) => {
        acc[program._id] = program;
        return acc;
      }, {});

      return {
        allPrograms: allProgramsObject,
        featuredPrograms: data.featuredPrograms,
      };
    }
    return {
      allPrograms: data.allPrograms,
      featuredPrograms: data.featuredPrograms,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Error fetching programs and featured: ${error.message}`
        : "Error fetching programs and featured";
    throw new Error(errorMessage, { cause: error });
  }
};

export const useAllPrograms = (): ProgramsDataInterface => {
  // No fallback object here on purpose. This used to default to `{ allPrograms: {} }`,
  // which is truthy, so the `!allPrograms` guard every consumer writes never fired and a
  // still-loading catalog was indistinguishable from an empty one. Leaving `data`
  // undefined lets those guards mean what they say.
  const { data, isPending: isProgramsLoading } = useQuery({
    queryKey: ["allProgramsAndFeatured"],
    queryFn: fetchProgramsAndFeatured,
    staleTime: 1000 * 60 * 60, // 1 hour
    refetchOnMount: true,
  });

  return {
    allPrograms: data?.allPrograms,
    featuredPrograms: data?.featuredPrograms,
    isProgramsLoading,
  };
};
