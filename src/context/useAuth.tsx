import { useAuth0 } from "@auth0/auth0-react";
import type { User } from "@auth0/auth0-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useLocation } from "react-router-dom";

import type { GetAccessTokenSilently } from "@/utilities/auth";
import { persister } from "@/utilities/queryClient";

/**
 * `location.state` is typed `any` by react-router and is attacker-influenceable through
 * history entries, so narrow it rather than asserting a shape onto it.
 */
const attemptedRoute = (state: unknown): string | undefined => {
  if (typeof state !== "object" || state === null || !("from" in state)) return undefined;
  return typeof state.from === "string" ? state.from : undefined;
};

export interface UseAuthResult {
  logIn: () => void;
  logOut: () => void;
  getAccessTokenSilently: GetAccessTokenSilently;
  auth0Loading: boolean;
  auth0Error: Error | undefined;
  auth0User: User | undefined;
  isAuthenticated: boolean;
}

export const useAuth = (): UseAuthResult => {
  const {
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
    isLoading: auth0Loading,
    error: auth0Error,
    user: auth0User,
    isAuthenticated,
  } = useAuth0();

  const queryClient = useQueryClient();

  const location = useLocation();

  const logIn = useCallback(() => {
    // `ProtectedLayout` stashes the guarded route it bounced the visitor away from, so
    // prefer that over the page they are standing on — by the time they reach a log-in
    // button, the route they wanted is no longer the current one. `App`'s
    // `onRedirectCallback` is what actually navigates there once Auth0 comes back.
    const attempted = attemptedRoute(location.state);
    void loginWithRedirect({
      appState: { returnTo: attempted ?? `${location.pathname}${location.search}` },
    });
  }, [loginWithRedirect, location.pathname, location.search, location.state]);

  const logOut = useCallback(() => {
    // Clear all user queries from cache before logging out
    queryClient.removeQueries({ queryKey: ["user"] });
    // `removeQueries` only clears memory; the persisted localforage snapshot survives it.
    // Await the removal before redirecting — the redirect tears the page down, and an
    // in-flight IndexedDB write would not survive it. `finally` so a storage failure
    // still logs the user out.
    // `removeClient` is `Promisable<void>` — sync for some persisters, async for this one.
    void Promise.resolve(persister.removeClient()).finally(() => {
      void logout({ logoutParams: { returnTo: `${window.location.origin}/` } });
    });
  }, [logout, queryClient]);

  return {
    logIn,
    logOut,
    getAccessTokenSilently,
    auth0Loading,
    auth0Error,
    auth0User,
    isAuthenticated,
  };
};
