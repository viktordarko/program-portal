import { useMemo } from "react";
import type { FallbackProps } from "react-error-boundary";
import { useNavigate } from "react-router-dom";

import { Button, NeonContainer, WelcomeDiv } from "@/components/Reused/atoms";
import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";

import styles from "./ErrorFallback.module.css";

const SUPPORT_EMAIL = "support@example.com";

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const navigate = useNavigate();
  const { user } = useUserQuery();

  const { isAuthenticated, auth0User } = useAuth();

  const timeStamp = useMemo(() => new Date().toISOString(), []);

  const detailLines = useMemo(() => {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorStack = error instanceof Error ? error.stack : "No stack trace available";
    const userDetails = isAuthenticated
      ? [
          `User: ${auth0User?.name ?? "n/a"}`,
          `Email: ${auth0User?.email ?? "n/a"}`,
          `User ID: ${auth0User?.sub ?? "n/a"}`,
        ]
      : user
        ? [`Email: ${user.email ?? "n/a"}`, `User ID: ${user._id ?? "n/a"}`]
        : ["User: Not found"];

    return [
      `Timestamp: ${timeStamp}`,
      `URL: ${window.location.href}`,
      `Browser: ${navigator.userAgent}`,
      `Message: ${errorMessage}`,
      `Stack: ${errorStack ?? "No stack trace available"}`,
      ...userDetails,
    ];
  }, [auth0User, error, isAuthenticated, timeStamp, user]);

  const detailText = useMemo(() => detailLines.join("\n"), [detailLines]);

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent("Program Portal Error Report");
    const body = encodeURIComponent(detailText);
    return `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  }, [detailText]);

  const handleNavigation = (path: string) => {
    resetErrorBoundary();
    void navigate(path);
  };

  return (
    <>
      <WelcomeDiv id="app-error">
        <h3 className="together">Something went wrong on our side.</h3>
      </WelcomeDiv>
      <div className={styles.container}>
        <NeonContainer>
          <p>Try clicking the &quot;Go Home&quot; button</p>
          <p>Contact us for help if the error persists.</p>
        </NeonContainer>
        <NeonContainer borderless>
          <div className={styles.actions}>
            <Button onClick={() => handleNavigation("/")} type="button">
              Go Home
            </Button>
            <Button onClick={() => handleNavigation("/contact")}>Contact Page</Button>
            <Button>
              <a href={mailtoHref} className={styles.link}>
                Email Support
              </a>
            </Button>
          </div>
        </NeonContainer>
        <NeonContainer borderless>
          <p>Technical details (please share):</p>
          <pre className={styles.errorDetails}>{detailText}</pre>
        </NeonContainer>
      </div>
    </>
  );
};

export default ErrorFallback;
