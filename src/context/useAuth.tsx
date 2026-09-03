import { useAuth0 } from "@auth0/auth0-react";
import type { User } from "@auth0/auth0-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useLocation } from "react-router-dom";

import { IS_MOCK_API } from "@/config/api";
import { encodeDemoToken, GUEST_IDENTITY } from "@/mocks/subject";
import { AUTH_FAILURE_MESSAGE, type GetAccessTokenSilently } from "@/utilities/auth";
import { persister } from "@/utilities/queryClient";

import { useGuestMode } from "./guestMode";

/**
 * `location.state` is typed `any` by react-router and is attacker-influenceable through
 * history entries, so narrow it rather than asserting a shape onto it.
 */
const attemptedRoute = (state: unknown): string | undefined => {
  if (typeof state !== "object" || state === null || !("from" in state)) return undefined;
  return typeof state.from === "string" ? state.from : undefined;
};

/**
 * The profile Auth0 would have returned, for visitors who chose "View as guest".
 * `email_verified: true` is load-bearing: the memberships page gates its content on it.
 */
const GUEST_USER: User = {
  sub: GUEST_IDENTITY.sub,
  email: GUEST_IDENTITY.email,
  email_verified: true,
  name: "Guest",
  given_name: GUEST_IDENTITY.given_name,
  family_name: GUEST_IDENTITY.family_name,
  nickname: GUEST_IDENTITY.nickname,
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
    getAccessTokenSilently: auth0GetAccessTokenSilently,
    isLoading,
    error,
    user,
    isAuthenticated: auth0IsAuthenticated,
  } = useAuth0();

  const { isGuest, exitGuest } = useGuestMode();
  const queryClient = useQueryClient();
  const location = useLocation();

  const logIn = useCallback(() => {
    // A guest who signs in leaves guest mode first, so Auth0's identity wins once it returns.
    exitGuest();
    // `ProtectedLayout` stashes the guarded route it bounced the visitor away from, so
    // prefer that over the page they are standing on — by the time they reach a log-in
    // button, the route they wanted is no longer the current one. `App`'s
    // `onRedirectCallback` is what actually navigates there once Auth0 comes back.
    const attempted = attemptedRoute(location.state);
    void loginWithRedirect({
      appState: { returnTo: attempted ?? `${location.pathname}${location.search}` },
    });
  }, [exitGuest, loginWithRedirect, location.pathname, location.search, location.state]);

  const logOut = useCallback(() => {
    // Clear all user queries from cache before logging out
    queryClient.removeQueries({ queryKey: ["user"] });
    // `removeQueries` only clears memory; the persisted localforage snapshot survives it.
    // Await the removal before redirecting — the redirect tears the page down, and an
    // in-flight IndexedDB write would not survive it. `finally` so a storage failure
    // still logs the user out.
    // `removeClient` is `Promisable<void>` — sync for some persisters, async for this one.
    if (isGuest) {
      // No Auth0 session to end. The guest's watch-page entries are keyed by the guest
      // subject, so they cannot leak into a real account; they are dropped anyway so the
      // next guest starts from what storage holds.
      queryClient.removeQueries({ queryKey: ["videos"] });
      void Promise.resolve(persister.removeClient()).finally(() => {
        exitGuest();
        // A full document load, exactly as the Auth0 logout below does — not a router
        // navigation. `ProtectedLayout` renders `<Navigate to={redirectTo}>` the moment the
        // user query disappears, and that redirect commits *after* an in-app navigation
        // home, so a guest signing out from the watch page landed on /notauthorized. A new
        // document also guarantees no cached query outlives the sign-out.
        window.location.assign("/");
      });
      return;
    }
    void Promise.resolve(persister.removeClient()).finally(() => {
      void logout({ logoutParams: { returnTo: `${window.location.origin}/` } });
    });
  }, [exitGuest, isGuest, logout, queryClient]);

  /**
   * The seam between the app and its API. Against the mock, the bearer the fetch hooks send
   * is a `demo:` token carrying the identity claims (see src/mocks/subject.ts) instead of
   * the Auth0 JWT — but Auth0 is still asked for a token first, so a broken tenant
   * configuration surfaces exactly where it would in production. Against a remote server
   * the JWT passes through untouched. Guests never reach Auth0.
   */
  const getAccessTokenSilently = useCallback<GetAccessTokenSilently>(
    async (options) => {
      if (isGuest) return encodeDemoToken(GUEST_IDENTITY);
      const token = await auth0GetAccessTokenSilently(options);
      if (!IS_MOCK_API) return token;
      if (!user?.sub) throw new Error(AUTH_FAILURE_MESSAGE);
      return encodeDemoToken({
        sub: user.sub,
        email: user.email ?? `${user.sub}@example.invalid`,
        given_name: user.given_name,
        family_name: user.family_name,
        nickname: user.nickname,
        picture: user.picture,
      });
    },
    [auth0GetAccessTokenSilently, isGuest, user],
  );

  return {
    logIn,
    logOut,
    getAccessTokenSilently,
    auth0Loading: isGuest ? false : isLoading,
    auth0Error: isGuest ? undefined : error,
    auth0User: isGuest ? GUEST_USER : user,
    isAuthenticated: isGuest || auth0IsAuthenticated,
  };
};
