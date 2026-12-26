import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { useLocation } from "react-router-dom";

import ErrorFallback from "./ErrorFallback";

/**
 * Sits inside the page frame, so a page that fails leaves the header and footer usable, and
 * following any link clears it. Resetting also lets a query that threw run again.
 */
const AppErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const { pathname } = useLocation();
  const { reset } = useQueryErrorResetBoundary();

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={reset} resetKeys={[pathname]}>
      {children}
    </ErrorBoundary>
  );
};

export default AppErrorBoundary;
