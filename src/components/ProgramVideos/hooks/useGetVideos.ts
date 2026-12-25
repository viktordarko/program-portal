import { useQuery } from "@tanstack/react-query";

import { handleSortModules } from "@/components/Reused/handlers";
import { useAuth } from "@/context/useAuth";
import { ApiError, apiFetch, parseJson } from "@/utilities/api";
import type { GetAccessTokenSilently } from "@/utilities/auth";

import { ProgramVideos, VideosFetchedObject, type VideosQueryData } from "../interfaces";

interface VideosRequest {
  programId: string;
  combo: string;
  getAccessTokenSilently: GetAccessTokenSilently;
}

/** `null`: the program is in the catalogue, but nothing has been published in it yet. */
const fetchVideos = async ({
  programId,
  combo,
  getAccessTokenSilently,
}: VideosRequest): Promise<VideosQueryData | null> => {
  const query = combo ? `?${new URLSearchParams({ combo }).toString()}` : "";
  const response = await apiFetch(`get-videos/${encodeURIComponent(programId)}${query}`, {
    getAccessTokenSilently,
  });

  if (response.status === 204) return null;
  if (!response.ok) {
    throw new ApiError(response.status, `${response.status} ${response.statusText}`.trim());
  }

  const { data, modulesStatus, notes } = await parseJson<VideosFetchedObject>(response);
  if (!data) return null;

  const sortedVideos: ProgramVideos = {};
  for (const module of handleSortModules(Object.keys(data))) {
    if (data[module]) sortedVideos[module] = data[module];
  }
  return { sortedVideos, modulesStatus, notes };
};

/** What the page can do about a failed lookup, by the status the API answered with. */
export type VideosFailure = "wrongChain" | "notAuthorized" | "failed";

const classifyFailure = (error: Error | null): VideosFailure | undefined => {
  if (!error) return undefined;
  if (error instanceof ApiError && error.status === 403) return "wrongChain";
  if (error instanceof ApiError && error.status === 402) return "notAuthorized";
  return "failed";
};

export const useGetVideos = ({ programId, combo }: { programId: string; combo: string }) => {
  const { isAuthenticated, getAccessTokenSilently, auth0User } = useAuth();
  const { data, error, isPending, refetch } = useQuery({
    // `combo` changes the response, so it has to be part of the key. The mutation hooks update
    // this entry with setQueriesData, which matches on the prefix, so they still reach whichever
    // combo variant is cached.
    queryKey: ["videos", programId, auth0User?.sub, combo],
    staleTime: 1000 * 60 * 30, // Data is fresh for 30 minutes (no refetch needed)
    queryFn: () => fetchVideos({ programId, combo, getAccessTokenSilently }),
    enabled: isAuthenticated && !!programId && !!auth0User,
    // A refusal is an answer: asking again would only delay showing it.
    retry: (failureCount, failure) => !(failure instanceof ApiError) && failureCount < 2,
  });

  return {
    videos: data,
    failure: classifyFailure(error),
    isLoadingVideos: isPending,
    retry: refetch,
  };
};
