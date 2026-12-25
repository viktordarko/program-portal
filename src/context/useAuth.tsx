import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useLocation } from "react-router-dom";

import { IS_MOCK_API } from "@/config/api";
import { encodeDemoToken, GUEST_IDENTITY } from "@/mocks/subject";
import { AUTH_FAILURE_MESSAGE, type AuthUser, type GetAccessTokenSilently } from "@/utilities/auth";

import { attemptedRoute } from "./attemptedRoute";
import { useGuestMode } from "./guestMode";
import { useIdentity } from "./identity";

/**
 * The profile Auth0 would have returned, for visitors who entered as guests.
 * `email_verified: true` is load-bearing: without it the passes page asks for a verified address.
 */
const GUEST_USER: AuthUser = {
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
  auth0User: AuthUser | undefined;
  isAuthenticated: boolean;
}

export const useAuth = (): UseAuthResult => {
  const identity = useIdentity();
  const { isGuest, exitGuest } = useGuestMode();
  const queryClient = useQueryClient();
  const location = useLocation();
  // `location.state` is `any`; this is the only place it is read here.
  const attempted = attemptedRoute(location.state);
  const current = `${location.pathname}${location.search}`;

  const logIn = useCallback(() => {
    // A guest who signs in leaves guest mode first, so Auth0's identity wins once it returns.
    exitGuest();
    // Prefer the guarded route `ProtectedLayout` bounced the visitor away from over the page
    // they are standing on: by the time they reach a sign-in button it is no longer current.
    identity.logIn(attempted ?? current);
  }, [attempted, current, exitGuest, identity]);

  const logOut = useCallback(() => {
    queryClient.removeQueries({ queryKey: ["user"] });
    if (!isGuest) {
      identity.logOut();
      return;
    }
    queryClient.removeQueries({ queryKey: ["videos"] });
    exitGuest();
    // A full document load, exactly as the Auth0 logout does, not a router navigation.
    // `ProtectedLayout` redirects the moment the user query disappears, and that redirect would
    // commit after an in-app navigation home. A new document also guarantees that no cached query
    // outlives the session.
    window.location.assign("/");
  }, [exitGuest, identity, isGuest, queryClient]);

  /**
   * The seam between the app and its API. Against the mock, the bearer is a `demo:` token
   * carrying the identity claims (see src/mocks/subject.ts) instead of the Auth0 JWT, but Auth0
   * is still asked for a token first, so a broken tenant configuration surfaces exactly where it
   * would in production. Against a remote server the JWT passes through untouched.
   */
  const getAccessTokenSilently = useCallback<GetAccessTokenSilently>(
    async (options) => {
      if (isGuest) return encodeDemoToken(GUEST_IDENTITY);
      const token = await identity.getAccessTokenSilently(options);
      if (!IS_MOCK_API) return token;
      const { user } = identity;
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
    [identity, isGuest],
  );

  return {
    logIn,
    logOut,
    getAccessTokenSilently,
    auth0Loading: !isGuest && identity.isLoading,
    auth0User: isGuest ? GUEST_USER : identity.user,
    isAuthenticated: isGuest || identity.isAuthenticated,
  };
};
