import { toast } from "react-toastify";

import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";
import { createErrorToastOptions, createSuccessToastOptions } from "@/utilities/toastOptions";

import { parseJson } from "./apiHandlers";

interface UploadImageResponse {
  imageUrl?: string;
  message?: string;
  error?: string;
}

export const handleUserImgUpload = async (
  originalFile: string,
  newFile: File | null,
  folder: string,
  toastMessage: string,
  accessToken: string,
) => {
  if (!newFile) {
    return originalFile;
  }
  const toastId = toast.loading(toastMessage);
  try {
    const formData = new FormData();
    formData.append("file", newFile);
    formData.append("cloudinaryFolder", folder);

    const uploadResponse = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/api/upload-user-image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      },
    );
    if (uploadResponse.status === 401) {
      throw new Error(AUTH_FAILURE_MESSAGE);
    }
    const responseData = await parseJson<UploadImageResponse>(uploadResponse);

    if (uploadResponse.status === 200) {
      toast.update(
        toastId,
        createSuccessToastOptions({
          message: responseData.message ?? "Image uploaded.",
          autoClose: 2000,
        }),
      );
      return responseData.imageUrl ?? originalFile;
    }
    const errorMessage = responseData.error ?? responseData.message ?? "Failed to upload image";
    throw new Error(errorMessage);
  } catch (error) {
    if (error instanceof Error && error.message === AUTH_FAILURE_MESSAGE) {
      toast.update(
        toastId,
        createErrorToastOptions({
          message: error.message,
          autoClose: false,
          closeButton: true,
        }),
      );
      throw error;
    }

    toast.update(
      toastId,
      createErrorToastOptions({
        message: `An error occurred while uploading the image: ${
          error instanceof Error ? error.message : String(error)
        }`,
        autoClose: false,
        closeButton: true,
      }),
    );
    return originalFile;
  }
};
