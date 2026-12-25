import { type AppState, Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { AUTH0 } from "@/config/auth";
import { AUTH_FAILURE_MESSAGE } from "@/utilities/auth";

import type { Identity } from "./identity";

type OnChange = (identity: Identity) => void;

const Report = ({ onChange }: { onChange: OnChange }) => {
  const { isLoading, isAuthenticated, user, getAccessTokenSilently, loginWithRedirect, logout } =
    useAuth0();

  useEffect(() => {
    onChange({
      isLoading,
      isAuthenticated,
      user,
      getAccessTokenSilently: async (options) => {
        const token = await getAccessTokenSilently(options);
        // Auth0 resolves to `undefined` once the session ceiling is reached: signed out.
        if (!token) throw new Error(AUTH_FAILURE_MESSAGE);
        return token;
      },
      logIn: (returnTo) => void loginWithRedirect({ appState: { returnTo } }),
      logOut: () => void logout({ logoutParams: { returnTo: `${window.location.origin}/` } }),
    });
  }, [
    getAccessTokenSilently,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    onChange,
    user,
  ]);

  return null;
};

/**
 * Runs the Auth0 session and reports it upwards. Mounted beside the app rather than around it, so
 * the page on screen is not rebuilt when this chunk arrives.
 */
const Auth0Identity = ({ onChange }: { onChange: OnChange }) => {
  const navigate = useNavigate();

  // Auth0's default callback only strips `?code=&state=` from the URL, leaving the member
  // wherever `redirect_uri` put them, always the origin. `useAuth.logIn` puts the route they
  // were after into `appState.returnTo`; this is the half that acts on it.
  const onRedirectCallback = useCallback(
    (appState?: AppState) => {
      void navigate(appState?.returnTo ?? "/", { replace: true });
    },
    [navigate],
  );

  return (
    <Auth0Provider
      domain={AUTH0.domain}
      clientId={AUTH0.clientId}
      // In-memory storage plus the hidden iframe silently fails to renew a session in browsers
      // that block third-party cookies. Refresh tokens in localStorage work in all of them.
      cacheLocation="localstorage"
      useRefreshTokens
      useRefreshTokensFallback
      onRedirectCallback={onRedirectCallback}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: AUTH0.audience || undefined,
      }}
    >
      <Report onChange={onChange} />
    </Auth0Provider>
  );
};

export default Auth0Identity;
