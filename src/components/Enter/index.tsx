import { Navigate, useLocation } from "react-router-dom";

import { Button } from "@/components/Reused/atoms";
import { IS_MOCK_API } from "@/config/api";
import { AUTH0_ENABLED } from "@/config/auth";
import { site } from "@/config/site";
import { attemptedRoute } from "@/context/attemptedRoute";
import { useGuestMode } from "@/context/guestMode";
import { useAuth } from "@/context/useAuth";

import styles from "./index.module.css";

/**
 * The door. Anyone who opens a film link without a pass lands here, and goes on to that film once
 * they are in: entering or signing in makes them authenticated, and the redirect does the rest.
 */
const Enter = () => {
  const { logIn, isAuthenticated } = useAuth();
  const { enterGuest } = useGuestMode();
  const attempted = attemptedRoute(useLocation().state);

  if (isAuthenticated) return <Navigate to={attempted ?? "/myprograms"} replace />;

  return (
    <section className={styles.page}>
      <title>{`Come in | ${site.name}`}</title>
      <h1>You need a pass to go in</h1>
      <p>
        {attempted
          ? "A guest pass lets you in straight away, with no account and nothing to pay, and takes you on to the page you asked for."
          : "A guest pass opens the library straight away, with no account and nothing to pay."}
      </p>
      <div className={styles.actions}>
        {IS_MOCK_API && (
          <Button theme="solid" type="button" onClick={enterGuest}>
            Enter as guest
          </Button>
        )}
        {AUTH0_ENABLED && (
          <Button type="button" onClick={logIn}>
            Sign in
          </Button>
        )}
      </div>
    </section>
  );
};

export default Enter;
