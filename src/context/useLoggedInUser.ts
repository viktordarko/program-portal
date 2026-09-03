import { useOutletContext } from "react-router-dom";

import type { LoggedInUser } from "@/interfaces";

export interface ProtectedOutletContext {
  loggedInUser: LoggedInUser;
}

/**
 * The signed-in member, for routes rendered under `ProtectedLayout`.
 *
 * Non-nullable by construction: the layout does not render its `Outlet` until the
 * lookup has resolved to an active account, so a component reached this call at all
 * only because the user exists. Callers no longer need a `!user` branch.
 */
export const useLoggedInUser = (): LoggedInUser =>
  useOutletContext<ProtectedOutletContext>().loggedInUser;
