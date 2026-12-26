import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { handleUserImgUpload } from "@/components/Reused/handlers/handleUserImgUpload";
import { useAuth } from "@/context/useAuth";
import { ApiMessageResponse, DataForForm } from "@/interfaces";
import { ApiError, apiJson, errorMessage } from "@/utilities/api";
import type { GetAccessTokenSilently } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

const editUserInfo = async ({
  formData,
  getAccessTokenSilently,
}: {
  formData: DataForForm;
  getAccessTokenSilently: GetAccessTokenSilently;
}) => {
  const toastId = toast.loading("Updating Info...");
  try {
    let picture = formData.picture ?? undefined;
    if (formData.imageFile && formData.email) {
      picture = await handleUserImgUpload(
        formData.picture ?? "",
        formData.imageFile,
        "profile-photos",
        "Uploading image...",
        getAccessTokenSilently,
      );
    }
    const { message } = await apiJson<ApiMessageResponse>("update-user", {
      method: "PATCH",
      json: { ...formData, picture },
      getAccessTokenSilently,
    });
    toast.update(toastId, createSuccessToastOptions({ message }));
  } catch (error) {
    // A 409 means the edit changed nothing or clashes with existing data: worth saying, not worth
    // an alarm.
    if (error instanceof ApiError && error.status === 409) {
      toast.update(toastId, {
        render: error.message,
        type: "info",
        theme: "dark",
        isLoading: false,
        autoClose: 2000,
        closeOnClick: true,
      });
    } else {
      toast.update(toastId, createErrorToastOptions({ message: errorMessage(error) }));
    }
    throw error;
  }
};

export const useEditUserInfo = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth();

  const { mutate: editUser, isPending } = useMutation({
    mutationKey: ["editUser"],
    mutationFn: (values: { formData: DataForForm }) =>
      editUserInfo({ ...values, getAccessTokenSilently }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user"] }),
  });
  return { editUser, isPending };
};
