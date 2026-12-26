import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { ApiMessageResponse } from "@/interfaces";
import { apiJson, errorMessage } from "@/utilities/api";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { DeleteNoteInput, VideosQueryData } from "../interfaces";
import { applyNoteDeletion } from "./cacheUpdaters";
import { Authenticated } from "./types";

const deleteNoteOnServer = async ({
  getAccessTokenSilently,
  programId,
  ...input
}: Authenticated<DeleteNoteInput>) => {
  const toastId = toast.loading("Deleting note...");
  try {
    const parsed = await apiJson<ApiMessageResponse>("delete-note", {
      method: "DELETE",
      json: { programId, ...input },
      getAccessTokenSilently,
    });
    toast.update(toastId, createSuccessToastOptions({ message: parsed.message, autoClose: 3000 }));
    return input;
  } catch (error) {
    toast.update(toastId, createErrorToastOptions({ message: errorMessage(error) }));
    throw error;
  }
};

export const useDeleteNote = ({
  programId,
  onDeleted,
}: {
  programId: string;
  onDeleted: () => void;
}) => {
  const queryClient = useQueryClient();
  const { auth0User, getAccessTokenSilently } = useAuth();
  const { mutate: deleteNote, isPending: deleteIsPending } = useMutation({
    mutationKey: ["deleteNote"],
    mutationFn: (values: DeleteNoteInput) =>
      deleteNoteOnServer({
        ...values,
        programId,
        getAccessTokenSilently,
      }),
    onSuccess: ({ noteId, selectedModule }) => {
      queryClient.setQueriesData<VideosQueryData>(
        { queryKey: ["videos", programId, auth0User?.sub] },
        applyNoteDeletion({ selectedModule, noteId }),
      );
      onDeleted();
    },
  });

  return { deleteNote, deleteIsPending };
};
