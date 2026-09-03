import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { handleSortModules } from "@/components/Reused/handlers";
import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { useAuth } from "@/context/useAuth";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";

import { ProgramVideos, VideosFetchedObject } from "../interfaces";

interface GetVideosProps {
  accessToken?: string;
  programId: string;
  combo: string;
  navigate: (path: string) => void | Promise<void>;
}

const getVideosFromServer = async ({ accessToken, programId, combo, navigate }: GetVideosProps) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/get-videos/${programId}${combo ? `?combo=${combo}` : ""}`,
      {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    switch (response.status) {
      case 200: {
        const { data, modulesStatus, notes } = await parseJson<VideosFetchedObject>(response);
        if (!data) {
          void navigate("/myprograms");
          throw new Error("No videos found for this program");
        }
        const sortedModules = handleSortModules(Object.keys(data));
        const sortedVideos: ProgramVideos = sortedModules.reduce(
          (sortedData: ProgramVideos, module) => {
            const moduleData = data[module];
            if (moduleData) sortedData[module] = moduleData;
            return sortedData;
          },
          {},
        );
        //dismiss any existing toasts
        toast.dismiss();
        return { sortedVideos, modulesStatus, notes };
      }
      case 403:
        void navigate(`/program/watch/${programId}`);
        throw new Error("Re-trying...");
      case 401:
        throw new Error(AUTH_FAILURE_MESSAGE);
      case 204:
        void navigate("/myprograms");
        throw new Error("No videos found for this program");
      case 402:
        void navigate("/notauthorized");
        throw new Error("Not authorized");
      default:
        throw new Error(`Unexpected response status: ${response.status}`);
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? `An error occurred: ${error.message}` : "An unknown error occurred";
    toast.error(errorMessage);
    throw new Error(errorMessage, { cause: error });
  }
};

export const useGetVideos = ({ programId, combo, navigate }: GetVideosProps) => {
  const { isAuthenticated, getAccessTokenSilently, auth0User } = useAuth();
  const { data, isLoading } = useQuery({
    // `combo` goes into the request URL and changes the response, so it has to be part
    // of the key — without it, a second visit under a different combo context silently
    // reused the first result for the whole 30-minute staleTime. The mutation hooks
    // update this entry with setQueriesData, which matches on the prefix, so they still
    // reach whichever combo variant is cached.
    queryKey: ["videos", programId, auth0User?.sub, combo],
    staleTime: 1000 * 60 * 30, // Data is fresh for 30 minutes (no refetch needed)
    queryFn: async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        return await getVideosFromServer({
          accessToken,
          programId,
          combo,
          navigate,
        });
      } catch (error) {
        console.error("Error fetching videos:", error);
        throw error;
      }
    },
    enabled: isAuthenticated && !!programId && !!auth0User,
  });

  return {
    programVideos: data?.sortedVideos,
    modulesStatus: data?.modulesStatus,
    notes: data?.notes,
    isLoadingVideos: isLoading,
  };
};
