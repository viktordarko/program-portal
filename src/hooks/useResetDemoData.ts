import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { AUTH_FAILURE_MESSAGE, type GetAccessTokenSilently } from "@/utilities/auth";

/** Demo-only route: the mock forgets everything stored under the caller's identity. */
const resetOnServer = async (getAccessTokenSilently: GetAccessTokenSilently) => {
  const accessToken = await getAccessTokenSilently();
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/demo/reset`, {
    method: "POST",
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 401) throw new Error(AUTH_FAILURE_MESSAGE);
  if (!response.ok) throw new Error(`${response.status} - ${response.statusText}`);
};

export const useResetDemoData = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth();

  const { mutate: resetDemoData, isPending } = useMutation({
    mutationKey: ["resetDemoData"],
    mutationFn: () => resetOnServer(getAccessTokenSilently),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ["videos"] });
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Demo data reset. The seeded profile is back.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { resetDemoData, isPending };
};
