import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "react-toastify";

import { parseJson } from "@/components/Reused/handlers/apiHandlers";
import type { LoggedInUser } from "@/interfaces";

import { handleMembershipLevel } from "./handleMembershipLevel";
import { useAuth } from "./useAuth";

const fetchUser = async (accessToken: string): Promise<LoggedInUser | null> => {
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/loginV2`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(response.statusText || response.status.toString());
  }

  const { user } = await parseJson<{ user: LoggedInUser }>(response);

  const userLevel = handleMembershipLevel({
    userPrograms: user.programs ?? {},
  });
  return { ...user, userLevel };
};

export const useUserQuery = () => {
  const { isAuthenticated, getAccessTokenSilently, auth0User } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    const queries = queryClient.getQueriesData({ queryKey: ["user"] });
    queries.forEach(([queryKey]) => {
      const userId = queryKey[1];
      if (userId !== auth0User?.sub) {
        queryClient.removeQueries({ queryKey });
      }
    });
  }, [auth0User?.sub, queryClient]);

  const { data, isLoading, isError } = useQuery<LoggedInUser | null>({
    queryKey: ["user", auth0User?.sub],
    queryFn: async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        return await fetchUser(accessToken);
      } catch (err) {
        toast.error(
          `Failed to load user data: ${err instanceof Error ? err.message : "Unknown error"}`,
        );

        throw err;
      }
    },
    enabled: isAuthenticated && !!auth0User, // Only fetch when authenticated
  });

  return {
    isLoading,
    user: data,
    // Surfaced so a route guard can stop waiting on a lookup that will never resolve.
    isUserError: isError,
  };
};
