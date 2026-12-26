import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { apiJson, errorMessage } from "@/utilities/api";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { EditNoteInput, EditNoteResponse, VideosQueryData } from "../interfaces";
import { applyNoteEdit } from "./cacheUpdaters";
import { Authenticated } from "./types";

const saveNoteEditToServer = async ({
  getAccessTokenSilently,
  programId,
  ...input
}: Authenticated<EditNoteInput>) => {
  const toastId = toast.loading("Saving Note...");
  try {
    const parsed = await apiJson<EditNoteResponse>("edit-note", {
      method: "PATCH",
      json: { programId, ...input },
      getAccessTokenSilently,
    });
    toast.update(toastId, createSuccessToastOptions({ message: parsed.message, autoClose: 3000 }));
    return { ...input, updatedContent: parsed.data };
  } catch (error) {
    toast.update(toastId, createErrorToastOptions({ message: errorMessage(error) }));
    throw error;
  }
};

export const useEditNote = ({
  handleCancelEdit,
  programId,
}: {
  handleCancelEdit: () => void;
  programId: string;
}) => {
  const queryClient = useQueryClient();
  const { auth0User, getAccessTokenSilently } = useAuth();
  const { mutate: editNote, isPending: editIsPending } = useMutation({
    mutationKey: ["editNote"],
    mutationFn: (values: EditNoteInput) =>
      saveNoteEditToServer({
        ...values,
        programId,
        getAccessTokenSilently,
      }),
    onSuccess: ({ updatedContent, selectedModule, noteId }) => {
      handleCancelEdit();
      return queryClient.setQueriesData<VideosQueryData>(
        { queryKey: ["videos", programId, auth0User?.sub] },
        applyNoteEdit({ selectedModule, noteId, updatedContent }),
      );
    },
  });
  return { editNote, editIsPending };
};
