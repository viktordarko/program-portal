import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/context/useAuth";
import type { ProtectedOutletContext } from "@/context/useLoggedInUser";
import { useUserQuery } from "@/context/useUserQuery";

import Loader from "./Reused/Loader";

/** Hoisted so the default does not create a new array identity on every render. */
const NO_REQUIRED_PROGRAMS: string[] = [];

interface ProtectedLayoutProps {
  /** Program IDs the account must hold. Empty means authentication alone is enough. */
  requiredPrograms?: string[];
  /** Where an unauthenticated visitor lands. */
  redirectTo?: string;
}

/**
 * Route guard, replacing the `useProtectedRoute` hook.
 *
 * The hook redirected from inside a `useEffect`, which runs *after* paint: a protected
 * component got one full render with unauthorized data on screen before the redirect
 * fired. Rendering `<Navigate>` instead of calling `navigate()` makes the guard part of
 * the render pass, so nothing downstream mounts unless the check has already passed.
 *
 * Children reach the user through `useLoggedInUser`, which is non-nullable — being
 * rendered at all is the proof it exists.
 */
const ProtectedLayout = ({
  requiredPrograms = NO_REQUIRED_PROGRAMS,
  redirectTo = "/",
}: ProtectedLayoutProps) => {
  const { isAuthenticated, auth0Loading } = useAuth();
  const { user, isLoading: userLoading, isUserError } = useUserQuery();
  const location = useLocation();

  if (auth0Loading) return <Loader />;

  // Hand the attempted route to the page we bounce to, so its log-in button can send the
  // member back here afterwards instead of stranding them on the landing page.
  if (!isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  // The gap the old `auth0Loading || userLoading` formula missed. A query that is enabled
  // but has not started fetching reports `isLoading: false` with no data, so for one tick
  // an authenticated member looked like a failed lookup and got bounced to the landing
  // page. Hold the loader until the fetch actually resolves — or errors, which must break
  // the wait rather than spin forever.
  if (userLoading || (!user && !isUserError)) return <Loader />;

  if (!user) return <Navigate to={redirectTo} replace />;

  if (!user.isActive) return <Navigate to="/userprofile" replace />;

  if (requiredPrograms.length > 0) {
    const ownedPrograms = new Set(Object.keys(user.programs ?? {}));
    if (!requiredPrograms.every((programId) => ownedPrograms.has(programId))) {
      return <Navigate to="/notauthorized" replace />;
    }
  }

  return <Outlet context={{ loggedInUser: user } satisfies ProtectedOutletContext} />;
};

export default ProtectedLayout;
