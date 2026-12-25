import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import type { LoggedInUser } from "@/interfaces";
import { apiJson } from "@/utilities/api";
import type { GetAccessTokenSilently } from "@/utilities/auth";

import { useAuth } from "./useAuth";

const fetchUser = async (getAccessTokenSilently: GetAccessTokenSilently): Promise<LoggedInUser> => {
  const { user } = await apiJson<{ user: LoggedInUser }>("loginV2", { getAccessTokenSilently });
  return user;
};

/**
 * The signed-in member. `throwOnError` is for a page that cannot render without them; the header
 * and other bystanders leave it off and simply show less.
 */
export const useUserQuery = ({ throwOnError = false }: { throwOnError?: boolean } = {}) => {
  const { isAuthenticated, getAccessTokenSilently, auth0User } = useAuth();
  const queryClient = useQueryClient();

  // One member's record must not outlive their session in this tab.
  useEffect(() => {
    queryClient.removeQueries({
      queryKey: ["user"],
      predicate: ({ queryKey }) => queryKey[1] !== auth0User?.sub,
    });
  }, [auth0User?.sub, queryClient]);

  const { data, isLoading } = useQuery({
    queryKey: ["user", auth0User?.sub],
    queryFn: () => fetchUser(getAccessTokenSilently),
    enabled: isAuthenticated && !!auth0User, // Only fetch when authenticated
    throwOnError,
  });

  return { isLoading, user: data };
};
