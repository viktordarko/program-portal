import { ErrorBoundary } from "react-error-boundary";

import ErrorFallback from "./ErrorFallback";

const AppErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  return <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>;
};

export default AppErrorBoundary;
