import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { useAuth } from "@/context/useAuth";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { EditNoteInput, EditNoteResponse, VideosQueryData } from "../interfaces";
import { applyNoteEdit } from "./cacheUpdaters";
import { Authenticated } from "./types";

const saveNoteEditToServer = async ({
  selectedModule,
  noteId,
  content,
  programId,
  getAccessTokenSilently,
}: Authenticated<EditNoteInput>) => {
  const toastId = toast.loading("Saving Note...");
  try {
    const accessToken = await getAccessTokenSilently();
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/edit-note`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        programId,
        selectedModule,
        noteId,
        content,
      }),
    });
    if (response.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    const parsed = await parseJson<EditNoteResponse>(response);
    if (response.ok) {
      toast.update(
        toastId,
        createSuccessToastOptions({
          message: parsed.message,
          autoClose: 3000,
        }),
      );
      return { updatedContent: parsed.data, selectedModule, noteId };
    }
    throw new Error(parsed.message);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";

    toast.update(toastId, createErrorToastOptions({ message: errorMessage }));
    throw new Error(errorMessage, { cause: error });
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
