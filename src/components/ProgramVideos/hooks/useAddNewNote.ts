import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { apiJson, errorMessage } from "@/utilities/api";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { AddNoteInput, AddNoteResponse, VideosQueryData } from "../interfaces";
import { applyNewNote } from "./cacheUpdaters";
import { Authenticated } from "./types";

const addNoteToServer = async ({
  getAccessTokenSilently,
  programId,
  ...input
}: Authenticated<AddNoteInput>) => {
  const toastId = toast.loading("Saving Note...");
  try {
    const parsed = await apiJson<AddNoteResponse>("add-note", {
      method: "POST",
      json: { programId, ...input },
      getAccessTokenSilently,
    });
    toast.update(toastId, createSuccessToastOptions({ message: parsed.message, autoClose: 2000 }));
    return { selectedModule: input.selectedModule, newNote: parsed.note };
  } catch (error) {
    toast.update(toastId, createErrorToastOptions({ message: errorMessage(error) }));
    throw error;
  }
};

export const useAddNewNote = ({
  resetStates,
  programId,
}: {
  resetStates: () => void;
  programId: string;
}) => {
  const queryClient = useQueryClient();
  const { auth0User, getAccessTokenSilently } = useAuth();
  const { mutate: addNote, isPending } = useMutation({
    mutationKey: ["addNote"],
    mutationFn: (values: AddNoteInput) =>
      addNoteToServer({
        ...values,
        programId,
        getAccessTokenSilently,
      }),
    onSuccess: ({ selectedModule, newNote }) => {
      resetStates();
      return queryClient.setQueriesData<VideosQueryData>(
        { queryKey: ["videos", programId, auth0User?.sub] },
        applyNewNote({ selectedModule, newNote }),
      );
    },
  });
  return { addNote, isPending };
};
