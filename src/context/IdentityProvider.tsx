import { lazy, Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";

import { AUTH0_ENABLED } from "@/config/auth";

import { type Identity, IDENTITY_PENDING, IdentityContext, SIGNED_OUT } from "./identity";

const Auth0Identity = lazy(() => import("./Auth0Identity"));

const IdentityProvider = ({ children }: { children: React.ReactNode }) => {
  const [identity, setIdentity] = useState<Identity>(AUTH0_ENABLED ? IDENTITY_PENDING : SIGNED_OUT);

  return (
    <IdentityContext value={identity}>
      {children}
      {AUTH0_ENABLED && (
        // Sign-in failing to load must not take the site down with it: guests never need it.
        <ErrorBoundary fallback={null} onError={() => setIdentity(SIGNED_OUT)}>
          <Suspense fallback={null}>
            <Auth0Identity onChange={setIdentity} />
          </Suspense>
        </ErrorBoundary>
      )}
    </IdentityContext>
  );
};

export default IdentityProvider;
