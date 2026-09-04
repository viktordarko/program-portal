import { ReactRouterNavigationProvider } from "@viktordarko/fullmode-renderer/react-router";
import { Outlet } from "react-router-dom";

import "./styles/fullmode-scope.css";

/**
 * Everything under `/landing`.
 *
 * The renderer navigates through an adapter rather than hard-coding a router, so links inside a
 * rendered page stay SPA navigations instead of full page loads. The provider has to sit inside
 * the router, which is why it lives here and not around the app.
 */
const LandingLayout = () => (
  <ReactRouterNavigationProvider>
    <Outlet />
  </ReactRouterNavigationProvider>
);

export default LandingLayout;
