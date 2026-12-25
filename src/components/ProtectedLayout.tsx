import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/context/useAuth";
import type { ProtectedOutletContext } from "@/context/useLoggedInUser";
import { useUserQuery } from "@/context/useUserQuery";

import Loader from "./Reused/Loader";

/**
 * Route guard. Rendering `<Navigate>` rather than calling `navigate()` from an effect makes the
 * guard part of the render pass, so nothing downstream mounts, or paints, before the check passes.
 *
 * Children reach the user through `useLoggedInUser`, which is non-nullable: being rendered at all
 * is the proof it exists.
 */
const ProtectedLayout = () => {
  const { isAuthenticated, auth0Loading } = useAuth();
  // A failed lookup throws to the page's error boundary, which says so and offers a retry.
  const { user } = useUserQuery({ throwOnError: true });
  const { pathname, search } = useLocation();

  if (auth0Loading) return <Loader />;

  // Hand the attempted route to the door, so entering or signing in leads back here.
  if (!isAuthenticated) {
    return <Navigate to="/enter" replace state={{ from: `${pathname}${search}` }} />;
  }

  if (!user) return <Loader />;

  return <Outlet context={{ loggedInUser: user } satisfies ProtectedOutletContext} />;
};

export default ProtectedLayout;
