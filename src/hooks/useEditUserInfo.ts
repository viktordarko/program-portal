import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { handleUserImgUpload } from "@/components/Reused/handlers/handleUserImgUpload";
import { useAuth } from "@/context/useAuth";
import { ApiMessageResponse, DataForForm } from "@/interfaces";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";
import type { GetAccessTokenSilently } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

/**
 * A 409 from the API — the edit conflicts with existing data, e.g. an email already in
 * use. It is a failure, but a soft one that has already shown its own "info" toast, so
 * the catch below rethrows it untouched rather than restyling it as an error.
 */
class ConflictError extends Error {
  override readonly name = "ConflictError";
}

const editUserInfo = async ({
  formData,
  getAccessTokenSilently,
}: {
  formData: DataForForm;
  getAccessTokenSilently: GetAccessTokenSilently;
}) => {
  const toastUser = toast.loading("Updating Info...");
  let pictureUrl = formData.picture ?? undefined;
  try {
    const accessToken = await getAccessTokenSilently();
    if (formData.imageFile && formData.email) {
      pictureUrl = await handleUserImgUpload(
        formData.picture ?? "",
        formData.imageFile,
        "profile-photos",
        "Uploading image...",
        accessToken,
      );
    }

    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/update-user`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ ...formData, picture: pictureUrl }),
    });
    if (response.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    const parsed = await parseJson<ApiMessageResponse>(response);
    if (response.status === 409) {
      toast.update(toastUser, {
        render: parsed.message,
        type: "info",
        theme: "dark",
        isLoading: false,
        autoClose: 2000,
        closeOnClick: true,
      });
      // Returning null here used to resolve the mutation successfully, so onSuccess ran:
      // it invalidated the user query (still unconfirmed) and called callBackFunc, which
      // closes the confirm-account modal. WelcomePage guards reopening with
      // hasInitialized, so the member could not get it back without a full reload.
      throw new ConflictError(parsed.message);
    }
    if (response.ok) {
      toast.update(toastUser, createSuccessToastOptions({ message: parsed.message }));
      return null;
    }
    throw new Error(parsed.message);
  } catch (error) {
    // Already reported with its own softer toast; restyling it as an error would be wrong.
    if (error instanceof ConflictError) throw error;

    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";

    toast.update(toastUser, createErrorToastOptions({ message: errorMessage }));
    throw new Error(errorMessage, { cause: error });
  }
};

export const useEditUserInfo = ({
  callBackFunc,
}: {
  callBackFunc?: () => void;
} = {}) => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth();

  const { mutate: editUser, isPending } = useMutation({
    mutationKey: ["editUser"],
    mutationFn: (values: { formData: DataForForm }) =>
      editUserInfo({ ...values, getAccessTokenSilently }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      if (callBackFunc) {
        callBackFunc();
      }
    },
  });
  return { editUser, isPending };
};
