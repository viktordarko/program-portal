import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { dropAllDrafts } from "@/components/ProgramVideos/noteDrafts";
import { useAuth } from "@/context/useAuth";
import type { ApiMessageResponse } from "@/interfaces";
import { apiJson } from "@/utilities/api";

/** Demo-only route: the mock forgets everything stored under the caller's identity. */
export const useResetDemoData = ({ onReset }: { onReset: () => void }) => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth();

  const { mutate: resetDemoData, isPending } = useMutation({
    mutationKey: ["resetDemoData"],
    mutationFn: () =>
      apiJson<ApiMessageResponse>("demo/reset", { method: "POST", getAccessTokenSilently }),
    onSuccess: async () => {
      dropAllDrafts();
      queryClient.removeQueries({ queryKey: ["videos"] });
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      onReset();
      toast.success("Demo data reset. The seeded profile is back.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { resetDemoData, isPending };
};
