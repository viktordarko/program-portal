import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { useAuth } from "@/context/useAuth";
import { ApiMessageResponse } from "@/interfaces";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { DeleteNoteInput, VideosQueryData } from "../interfaces";
import { applyNoteDeletion } from "./cacheUpdaters";
import { Authenticated } from "./types";

const deleteNoteOnServer = async ({
  noteId,
  selectedModule,
  programId,
  getAccessTokenSilently,
}: Authenticated<DeleteNoteInput>) => {
  const toastId = toast.loading("Deleting note...");
  try {
    const accessToken = await getAccessTokenSilently();
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/delete-note`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        programId,
        selectedModule,
        noteId,
      }),
    });
    if (response.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    const parsed = await parseJson<ApiMessageResponse>(response);
    if (response.ok) {
      toast.update(
        toastId,
        createSuccessToastOptions({ message: parsed.message, autoClose: 3000 }),
      );
      return { noteId, selectedModule };
    }
    throw new Error(parsed.message);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";

    toast.update(toastId, createErrorToastOptions({ message: errorMessage }));
    throw new Error(errorMessage, { cause: error });
  }
};

export const useDeleteNote = ({ programId }: { programId: string }) => {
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
    },
  });

  return { deleteNote, deleteIsPending };
};
