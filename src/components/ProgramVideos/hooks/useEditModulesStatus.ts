import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";

import { ModulesStatus, VideosQueryData } from "../interfaces";
import { applyModulesStatus } from "./cacheUpdaters";
import { PatchModulesStatusProps } from "./types";

const editModulesStatusOnServer = async ({
  programId,
  modulesStatus,
  getAccessTokenSilently,
}: PatchModulesStatusProps) => {
  try {
    const accessToken = await getAccessTokenSilently();
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/update-completed-modules/`,
      {
        method: "PATCH",
        body: JSON.stringify({
          programId,
          modulesStatus,
        }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    if (response.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    if (!response.ok) {
      throw new Error(`${response.status} - ${response.statusText}`);
    }
    return modulesStatus;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    toast.error(errorMessage);
    throw new Error(errorMessage, { cause: error });
  }
};

export const useEditModulesStatus = ({ programId }: { programId: string }) => {
  const queryClient = useQueryClient();
  const { auth0User, getAccessTokenSilently } = useAuth();
  const { mutate: editModulesStatus, isPending } = useMutation({
    mutationKey: ["editModulesStatus"],
    mutationFn: (modulesStatus: ModulesStatus) =>
      editModulesStatusOnServer({
        programId,
        modulesStatus,
        getAccessTokenSilently,
      }),
    onSuccess: (newModulesStatus) => {
      return queryClient.setQueriesData<VideosQueryData>(
        { queryKey: ["videos", programId, auth0User?.sub] },
        applyModulesStatus(newModulesStatus),
      );
    },
  });
  return { editModulesStatus, isPending };
};
