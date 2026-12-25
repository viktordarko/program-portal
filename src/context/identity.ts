import { createContext, useContext } from "react";

import type { AuthUser, GetAccessTokenSilently } from "@/utilities/auth";

/**
 * Who Auth0 says is here. The app reads this instead of the Auth0 SDK, so the SDK (about 70 kB
 * compressed) is only downloaded by a build that has a tenant, and never holds up the first page.
 * `useAuth` layers guest mode on top; components use that, not this.
 */
export interface Identity {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: AuthUser | undefined;
  getAccessTokenSilently: GetAccessTokenSilently;
  /** `returnTo` is where to land once Auth0 sends the member back. */
  logIn: (returnTo: string) => void;
  logOut: () => void;
}

const noop = () => {};

export const SIGNED_OUT: Identity = {
  isLoading: false,
  isAuthenticated: false,
  user: undefined,
  getAccessTokenSilently: () => Promise.reject(new Error("Sign-in is not set up on this site.")),
  logIn: noop,
  logOut: noop,
};

export const IDENTITY_PENDING: Identity = { ...SIGNED_OUT, isLoading: true };

export const IdentityContext = createContext<Identity>(SIGNED_OUT);

export const useIdentity = (): Identity => useContext(IdentityContext);
