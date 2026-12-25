import { toast } from "react-toastify";

import { ApiError, apiJson, errorMessage } from "@/utilities/api";
import type { GetAccessTokenSilently } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

interface UploadImageResponse {
  imageUrl?: string;
  message?: string;
}

/** Resolves to the picture to save: the new one, or the original when the upload failed. */
export const handleUserImgUpload = async (
  originalFile: string,
  newFile: File | null,
  folder: string,
  toastMessage: string,
  getAccessTokenSilently: GetAccessTokenSilently,
) => {
  if (!newFile) return originalFile;

  const toastId = toast.loading(toastMessage);
  try {
    const form = new FormData();
    form.append("file", newFile);
    form.append("cloudinaryFolder", folder);

    const { imageUrl, message } = await apiJson<UploadImageResponse>("upload-user-image", {
      method: "POST",
      form,
      getAccessTokenSilently,
    });
    toast.update(
      toastId,
      createSuccessToastOptions({ message: message ?? "Image uploaded.", autoClose: 2000 }),
    );
    return imageUrl ?? originalFile;
  } catch (error) {
    const isSignedOut = error instanceof ApiError && error.status === 401;
    const reason = errorMessage(error);
    toast.update(
      toastId,
      createErrorToastOptions({
        message: isSignedOut ? reason : `The image could not be uploaded: ${reason}`,
        autoClose: false,
        closeButton: true,
      }),
    );
    // Without a session the profile edit that follows would fail too, so stop here.
    if (isSignedOut) throw error;
    return originalFile;
  }
};
