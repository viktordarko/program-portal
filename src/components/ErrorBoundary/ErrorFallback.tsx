import { useState } from "react";
import type { FallbackProps } from "react-error-boundary";

import { Button } from "@/components/Reused/atoms";
import { MockUnavailableError } from "@/config/apiReady";
import { site } from "@/config/site";
import { errorMessage } from "@/utilities/api";

import styles from "./ErrorFallback.module.css";

const reportLink = (error: unknown, timeStamp: string): string => {
  const details = [
    `Time: ${timeStamp}`,
    `Page: ${window.location.href}`,
    `Browser: ${navigator.userAgent}`,
    `Message: ${errorMessage(error)}`,
    `Stack: ${error instanceof Error ? (error.stack ?? "none") : "none"}`,
  ].join("\n");
  const subject = encodeURIComponent(`${site.name} error report`);
  return `mailto:${site.supportEmail}?subject=${subject}&body=${encodeURIComponent(details)}`;
};

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const [timeStamp] = useState(() => new Date().toISOString());

  if (error instanceof MockUnavailableError) {
    return (
      <section className={styles.container} role="alert">
        <h1>This page cannot run in this browser window</h1>
        <p>
          The film library runs in your own browser, through a service worker, and this window did
          not allow one. Private windows and pages opened without https often do this. A normal
          window will work.
        </p>
        <p className={styles.reason}>{error.message}</p>
      </section>
    );
  }

  return (
    <section className={styles.container} role="alert">
      <h1>This page did not load</h1>
      <p className={styles.reason}>{errorMessage(error)}</p>
      <div className={styles.actions}>
        <Button theme="solid" type="button" onClick={resetErrorBoundary}>
          Try again
        </Button>
        <a href={reportLink(error, timeStamp)}>Email a report</a>
      </div>
    </section>
  );
};

export default ErrorFallback;
