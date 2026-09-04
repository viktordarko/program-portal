import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import { createErrorToastOptions } from "@/utilities/toastOptions";

import type { SignUpSubmissionData } from "../types";

/**
 * The landing signup. The original posted to the same `/api/sign-up-email` the portal used,
 * which passed the address and its tags to a mailing list; here the mock records the submission in
 * this browser and sends nothing anywhere.
 */
const submitSignUp = async (formData: SignUpSubmissionData): Promise<SignUpSubmissionData> => {
  const toastId = toast.loading("Signing you up...");
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/sign-up-email`, {
      body: JSON.stringify(formData),
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      method: "POST",
    });
    const parsed = await parseJson<{ message?: string }>(response);
    if (response.ok) {
      toast.dismiss(toastId);
      return formData;
    }
    throw new Error(parsed.message ?? "Failed to submit the form.");
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    toast.update(toastId, createErrorToastOptions({ message: errorMessage }));
    throw new Error(errorMessage, { cause: error });
  }
};

export const useSubmitForm = ({
  callBackFunc,
}: {
  callBackFunc: (data: SignUpSubmissionData) => void;
}) => {
  const { mutate: submitForm, isPending } = useMutation<
    SignUpSubmissionData,
    Error,
    SignUpSubmissionData
  >({
    mutationFn: submitSignUp,
    mutationKey: ["submitSignUp"],
    onSuccess: callBackFunc,
  });

  return { isPending, submitForm };
};
