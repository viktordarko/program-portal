import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { useAuth } from "@/context/useAuth";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { AddNoteInput, AddNoteResponse, VideosQueryData } from "../interfaces";
import { applyNewNote } from "./cacheUpdaters";
import { Authenticated } from "./types";

const addNoteToServer = async ({
  selectedModule,
  videoTimeStamp,
  content,
  videoUrl,
  programId,
  getAccessTokenSilently,
}: Authenticated<AddNoteInput>) => {
  const toastId = toast.loading("Saving Note...");
  try {
    const accessToken = await getAccessTokenSilently();
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/add-note`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        programId,
        selectedModule,
        videoTimeStamp,
        content,
        videoUrl,
      }),
    });
    if (response.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    const parsed = await parseJson<AddNoteResponse>(response);
    if (response.ok) {
      toast.update(
        toastId,
        createSuccessToastOptions({ message: parsed.message, autoClose: 2000 }),
      );
      return { selectedModule, newNote: parsed.note };
    }
    throw new Error(parsed.message);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";

    toast.update(toastId, createErrorToastOptions({ message: errorMessage }));
    throw new Error(errorMessage, { cause: error });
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
