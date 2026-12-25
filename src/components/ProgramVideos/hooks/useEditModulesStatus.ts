import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { ApiError, apiFetch, errorMessage } from "@/utilities/api";

import { ModulesStatus, VideosQueryData } from "../interfaces";
import { applyModulesStatus } from "./cacheUpdaters";
import { PatchModulesStatusProps } from "./types";

const editModulesStatusOnServer = async ({
  programId,
  modulesStatus,
  getAccessTokenSilently,
}: PatchModulesStatusProps) => {
  try {
    const response = await apiFetch("update-completed-modules/", {
      method: "PATCH",
      json: { programId, modulesStatus },
      getAccessTokenSilently,
    });
    // 304 is this route's way of saying the server already holds exactly this status.
    if (!response.ok && response.status !== 304) {
      throw new ApiError(response.status, `${response.status} ${response.statusText}`.trim());
    }
    return modulesStatus;
  } catch (error) {
    toast.error(errorMessage(error));
    throw error;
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
