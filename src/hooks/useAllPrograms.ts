import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchWithETag } from "@/components/Reused/handlers/apiHandlers";
import { Program } from "@/interfaces";

type FeaturedPrograms = Record<1 | 2 | 3, string | null>;

interface CatalogResponse {
  allPrograms: Program[];
  featuredPrograms: FeaturedPrograms;
}

interface Catalog {
  /** Keyed by id. A plain object rather than a Map, so the cache can compare it structurally. */
  allPrograms: Record<string, Program>;
  featuredPrograms: FeaturedPrograms;
}

const fetchCatalog = async (): Promise<Catalog> => {
  const data = await fetchWithETag<CatalogResponse | Catalog>(
    "get-all-programs-and-featured",
    "allProgramsAndFeatured",
    "programsETag",
  );
  // A 304 answers with the cached entry, which is already keyed by id.
  const { allPrograms, featuredPrograms } = data;
  return {
    allPrograms: Array.isArray(allPrograms)
      ? Object.fromEntries(allPrograms.map((program) => [program._id, program]))
      : allPrograms,
    featuredPrograms,
  };
};

export const catalogQuery = queryOptions({
  queryKey: ["allProgramsAndFeatured"],
  queryFn: fetchCatalog,
  staleTime: 1000 * 60 * 60,
  refetchOnMount: true,
});

export const useAllPrograms = () => {
  // No fallback object here on purpose. This used to default to `{ allPrograms: {} }`, which is
  // truthy, so the `!allPrograms` guard every consumer writes never fired and a still-loading
  // catalog was indistinguishable from an empty one. A catalogue that fails to load throws to the
  // page's error boundary, which offers a retry: no page here can show anything without it.
  const { data, isPending } = useQuery({ ...catalogQuery, throwOnError: true });

  return {
    allPrograms: data?.allPrograms,
    featuredPrograms: data?.featuredPrograms,
    isProgramsLoading: isPending,
  };
};
